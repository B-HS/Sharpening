'use client'

import { useEffect, useRef, useState, type ChangeEvent, type FC, type FormEvent, type KeyboardEvent, type ReactNode } from 'react'
import { Bold, Code, Columns2, Eye, FileCode2, ImagePlus, Italic, Link2, PenLine, Redo2, Strikethrough, Underline, Undo2 } from 'lucide-react'
import { toast } from 'sonner'
import {
    computeChangedRange,
    createEditorHistoryStack,
    EDITOR_HISTORY_DEBOUNCE_MS,
    pushEditorHistory,
    stepEditorRedo,
    stepEditorUndo,
    type EditorHistoryStack,
} from '../internal/editor-history'
import {
    detectMarkdownStylesAtOffset,
    EMPTY_EDITOR_STYLES,
    getEditableSelectionOffsets,
    setEditableSelectionOffsets,
    toggleWrapMarkdownRange,
    type EditorActiveStyles,
} from '../internal/editor-selection'
import { MARKDOWN_LABELS } from '../internal/markdown-labels'
import { cn } from '../lib/cn'
import { formatLabelParts, type SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'
import { Button } from './button'
import { Input } from './input'
import { Markdown } from './markdown'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip'

const DEFAULT_LABELS: SharpeningLabels['editor'] = {
    placeholder: 'Markdown 본문을 입력하세요...',
    textbox: '마크다운 편집기',
    undo: '실행 취소',
    redo: '다시 실행',
    bold: '굵게 (600)',
    italic: '기울임',
    underline: '밑줄',
    strikethrough: '취소선',
    inlineCode: '인라인 코드',
    codeBlock: '코드 블록',
    link: '링크 삽입',
    image: '이미지 업로드',
    imageInput: '에디터 이미지 업로드',
    imageSuccessMessage: '이미지를 마크다운 본문에 삽입했습니다.',
    imageErrorMessage: '이미지 업로드에 실패했습니다.',
    write: '작성',
    split: '분할',
    preview: '미리보기',
    emptyPreviewMessage: '미리볼 마크다운 내용이 없습니다.',
    linkText: '링크 텍스트',
    linkUrl: '삽입할 링크 URL',
    applyLink: '적용',
    cancelLink: '취소',
    lineCount: '{count} lines',
    characterCount: '{count} chars',
}

export type EditorViewMode = 'write' | 'split' | 'preview'

export type EditorProps = {
    value?: string
    defaultValue?: string
    onChange?: (nextValue: string) => void
    onUploadImage?: (file: File) => Promise<string>
    placeholder?: string
    defaultViewMode?: EditorViewMode
    labels?: Partial<SharpeningLabels['editor']>
    className?: string
    minHeightClassName?: string
}

type ToolbarButtonProps = {
    label: string
    shortcut?: string
    isActive?: boolean
    isDisabled?: boolean
    onClick: () => void
    children: ReactNode
}

const EditorToolbarButton: FC<ToolbarButtonProps> = ({ label, shortcut, isActive = false, isDisabled = false, onClick, children }) => (
    <Tooltip>
        <TooltipTrigger asChild>
            <Button
                type='button'
                variant='ghost'
                size='bar-icon'
                disabled={isDisabled}
                aria-label={label}
                aria-pressed={isActive}
                onMouseDown={(event) => event.preventDefault()}
                onClick={onClick}
                className={cn(
                    'w-9 border-e border-border',
                    isActive
                        ? 'bg-foreground text-background hover:bg-foreground/90'
                        : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                )}>
                {children}
            </Button>
        </TooltipTrigger>
        <TooltipContent>
            <span>{label}</span>
            {shortcut && <span className='font-mono text-3xs text-muted-foreground'>{shortcut}</span>}
        </TooltipContent>
    </Tooltip>
)

export const Editor: FC<EditorProps> = ({
    value,
    defaultValue = '',
    onChange,
    onUploadImage,
    placeholder,
    defaultViewMode = 'split',
    labels,
    className,
    minHeightClassName = 'min-h-80',
}) => {
    const initialContent = value ?? defaultValue
    const editableRef = useRef<HTMLDivElement>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const toolbarScrollRef = useRef<HTMLDivElement>(null)
    const historyRef = useRef<EditorHistoryStack>(createEditorHistoryStack(initialContent))
    const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const isComposingRef = useRef(false)
    const savedSelectionRef = useRef<{ start: number; end: number }>({ start: initialContent.length, end: initialContent.length })

    const [internalValue, setInternalValue] = useState(initialContent)
    const [viewMode, setViewMode] = useState<EditorViewMode>(defaultViewMode)
    const [activeStyles, setActiveStyles] = useState<EditorActiveStyles>(EMPTY_EDITOR_STYLES)
    const [historyFlags, setHistoryFlags] = useState({ canUndo: false, canRedo: false })
    const [isLinkBarOpen, setIsLinkBarOpen] = useState(false)
    const [linkUrl, setLinkUrl] = useState('https://')
    const [isUploadingImage, setIsUploadingImage] = useState(false)
    const [isToolbarOverflowing, setIsToolbarOverflowing] = useState(false)
    const text = useLabels('editor', DEFAULT_LABELS, labels, { placeholder })
    const markdownText = useLabels('markdown', MARKDOWN_LABELS)

    const currentValue = value !== undefined ? value : internalValue
    const lineCount = currentValue ? currentValue.split('\n').length : 1
    const charCount = currentValue.length

    const syncHistoryFlags = () => {
        const stack = historyRef.current
        setHistoryFlags({
            canUndo: stack.index > 0,
            canRedo: stack.index < stack.entries.length - 1,
        })
    }

    const commitHistoryImmediate = (content: string, cursorOffset: number) => {
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current)
            debounceTimerRef.current = null
        }

        historyRef.current = pushEditorHistory(historyRef.current, { content, cursorOffset })
        syncHistoryFlags()
    }

    const scheduleHistoryCommit = (content: string, cursorOffset: number) => {
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current)
        }

        debounceTimerRef.current = setTimeout(() => {
            debounceTimerRef.current = null
            historyRef.current = pushEditorHistory(historyRef.current, { content, cursorOffset })
            syncHistoryFlags()
        }, EDITOR_HISTORY_DEBOUNCE_MS)
    }

    const applyContentToDom = (nextContent: string, nextStart: number, nextEnd = nextStart, shouldRecordImmediate = true) => {
        if (editableRef.current && editableRef.current.textContent !== nextContent) {
            editableRef.current.textContent = nextContent
        }

        if (value === undefined) {
            setInternalValue(nextContent)
        }
        onChange?.(nextContent)

        savedSelectionRef.current = { start: nextStart, end: nextEnd }
        setActiveStyles(detectMarkdownStylesAtOffset(nextContent, nextStart))

        if (shouldRecordImmediate) {
            commitHistoryImmediate(nextContent, nextEnd)
        }

        window.requestAnimationFrame(() => {
            if (editableRef.current && viewMode !== 'preview') {
                editableRef.current.focus()
                setEditableSelectionOffsets(editableRef.current, nextStart, nextEnd)
            }
        })
    }

    const refreshSelectionState = () => {
        const root = editableRef.current
        if (!root) {
            return
        }

        const offsets = getEditableSelectionOffsets(root)
        if (!offsets) {
            return
        }

        savedSelectionRef.current = offsets
        setActiveStyles(detectMarkdownStylesAtOffset(root.textContent ?? '', offsets.start))
    }

    const handleUndo = () => {
        const root = editableRef.current
        if (debounceTimerRef.current && root) {
            const offsets = getEditableSelectionOffsets(root) ?? savedSelectionRef.current
            commitHistoryImmediate(root.textContent ?? currentValue, offsets.end)
        }

        const result = stepEditorUndo(historyRef.current)
        if (!result.snapshot) {
            return
        }

        const restoredSelection = computeChangedRange(root?.textContent ?? currentValue, result.snapshot.content)
        historyRef.current = result.stack
        syncHistoryFlags()
        applyContentToDom(result.snapshot.content, restoredSelection.start, restoredSelection.end, false)
    }

    const handleRedo = () => {
        const result = stepEditorRedo(historyRef.current)
        if (!result.snapshot) {
            return
        }

        historyRef.current = result.stack
        syncHistoryFlags()
        applyContentToDom(result.snapshot.content, result.snapshot.cursorOffset, result.snapshot.cursorOffset, false)
    }

    const handleWrap = (prefix: string, suffix = prefix) => {
        const root = editableRef.current
        const content = root?.textContent ?? currentValue
        const offsets = (root ? getEditableSelectionOffsets(root) : null) ?? savedSelectionRef.current
        const clampedStart = Math.max(0, Math.min(content.length, offsets.start))
        const clampedEnd = Math.max(clampedStart, Math.min(content.length, offsets.end))

        const result = toggleWrapMarkdownRange(content, clampedStart, clampedEnd, prefix, suffix)
        applyContentToDom(result.nextContent, result.nextStart, result.nextEnd, true)
    }

    const handleInsertLinkSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const trimmedUrl = linkUrl.trim()

        if (!trimmedUrl) {
            setIsLinkBarOpen(false)
            return
        }

        const root = editableRef.current
        const content = root?.textContent ?? currentValue
        const offsets = savedSelectionRef.current
        const clampedStart = Math.max(0, Math.min(content.length, offsets.start))
        const clampedEnd = Math.max(clampedStart, Math.min(content.length, offsets.end))
        const selectedLabel = content.slice(clampedStart, clampedEnd) || text.linkText
        const snippet = `[${selectedLabel}](${trimmedUrl})`
        const nextContent = `${content.slice(0, clampedStart)}${snippet}${content.slice(clampedEnd)}`

        setIsLinkBarOpen(false)
        setLinkUrl('https://')
        applyContentToDom(nextContent, clampedStart + 1, clampedStart + 1 + selectedLabel.length, true)
    }

    const handleImageFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.item(0)
        event.target.value = ''

        if (!selectedFile) {
            return
        }

        setIsUploadingImage(true)
        try {
            const uploadedUrl = onUploadImage ? await onUploadImage(selectedFile) : URL.createObjectURL(selectedFile)
            const root = editableRef.current
            const content = root?.textContent ?? currentValue
            const offsets = savedSelectionRef.current
            const insertPos = Math.max(0, Math.min(content.length, offsets.end))
            const altText = selectedFile.name.replace(/\.[^.]+$/, '')
            const snippet = `\n![${altText}](${uploadedUrl})\n`
            const nextContent = `${content.slice(0, insertPos)}${snippet}${content.slice(insertPos)}`
            const nextCursor = insertPos + snippet.length

            applyContentToDom(nextContent, nextCursor, nextCursor, true)
            toast.success(text.imageSuccessMessage, { description: selectedFile.name })
        } catch {
            toast.error(text.imageErrorMessage)
        } finally {
            setIsUploadingImage(false)
        }
    }

    const handleInput = () => {
        const root = editableRef.current
        if (!root) {
            return
        }

        const nextContent = root.textContent ?? ''
        const offsets = getEditableSelectionOffsets(root) ?? { start: nextContent.length, end: nextContent.length }
        savedSelectionRef.current = offsets

        if (value === undefined) {
            setInternalValue(nextContent)
        }
        onChange?.(nextContent)
        setActiveStyles(detectMarkdownStylesAtOffset(nextContent, offsets.start))

        if (!isComposingRef.current) {
            scheduleHistoryCommit(nextContent, offsets.end)
        }
    }

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (isComposingRef.current || event.nativeEvent.isComposing) {
            return
        }

        const isMod = event.metaKey || event.ctrlKey
        const lowerKey = event.key.toLowerCase()

        if (isMod && lowerKey === 'z') {
            event.preventDefault()
            if (event.shiftKey) {
                handleRedo()
            } else {
                handleUndo()
            }
            return
        }

        if (isMod && lowerKey === 'y') {
            event.preventDefault()
            handleRedo()
            return
        }

        if (isMod && lowerKey === 'b') {
            event.preventDefault()
            handleWrap('**')
            return
        }

        if (isMod && lowerKey === 'i') {
            event.preventDefault()
            handleWrap('*')
            return
        }

        if (isMod && lowerKey === 'u') {
            event.preventDefault()
            handleWrap('<u>', '</u>')
            return
        }

        if (isMod && lowerKey === 'd') {
            event.preventDefault()
            handleWrap('~~')
            return
        }

        if (event.key === 'Tab') {
            event.preventDefault()
            const root = editableRef.current
            const content = root?.textContent ?? currentValue
            const offsets = (root ? getEditableSelectionOffsets(root) : null) ?? savedSelectionRef.current
            const nextContent = `${content.slice(0, offsets.start)}  ${content.slice(offsets.end)}`
            const nextCursor = offsets.start + 2
            applyContentToDom(nextContent, nextCursor, nextCursor, true)
            return
        }

        if (event.key === 'Enter') {
            event.preventDefault()
            const root = editableRef.current
            const content = root?.textContent ?? currentValue
            const offsets = (root ? getEditableSelectionOffsets(root) : null) ?? savedSelectionRef.current
            const isTrailingEmptyLine = offsets.end === content.length
            const insertText = isTrailingEmptyLine ? '\n\u200B' : '\n'
            const nextContent = `${content.slice(0, offsets.start)}${insertText}${content.slice(offsets.end)}`
            const nextCursor = offsets.start + 1
            applyContentToDom(nextContent, nextCursor, nextCursor, true)
        }
    }

    useEffect(() => {
        const root = editableRef.current
        if (!root || viewMode === 'preview') {
            return
        }

        if (root.textContent !== currentValue) {
            root.textContent = currentValue
        }
    }, [currentValue, viewMode])

    useEffect(() => {
        const toolbarScroll = toolbarScrollRef.current
        if (!toolbarScroll || typeof ResizeObserver === 'undefined') {
            return
        }

        const syncToolbarOverflow = () => setIsToolbarOverflowing(toolbarScroll.scrollWidth > toolbarScroll.clientWidth)
        syncToolbarOverflow()

        const resizeObserver = new ResizeObserver(syncToolbarOverflow)
        resizeObserver.observe(toolbarScroll)

        return () => resizeObserver.disconnect()
    }, [])

    useEffect(
        () => () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current)
            }
        },
        [],
    )

    return (
        <div data-slot='editor' className={cn('flex flex-col border border-border bg-card', className)}>
            <input
                ref={fileInputRef}
                type='file'
                accept='image/*'
                tabIndex={-1}
                aria-label={text.imageInput}
                onChange={(event) => void handleImageFileChange(event)}
                className='sr-only'
            />

            <div className='flex h-9 shrink-0 items-stretch justify-between border-b border-border bg-muted/30'>
                <div
                    ref={toolbarScrollRef}
                    className={cn(
                        'flex h-full min-w-0 items-stretch overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
                        isToolbarOverflowing && '[&>*:last-child]:border-e-0',
                    )}>
                    <EditorToolbarButton label={text.undo} shortcut='Ctrl+Z' isDisabled={!historyFlags.canUndo} onClick={handleUndo}>
                        <Undo2 className='size-3.5' />
                    </EditorToolbarButton>
                    <EditorToolbarButton label={text.redo} shortcut='Ctrl+Y' isDisabled={!historyFlags.canRedo} onClick={handleRedo}>
                        <Redo2 className='size-3.5' />
                    </EditorToolbarButton>
                    <EditorToolbarButton label={text.bold} shortcut='Ctrl+B' isActive={activeStyles.isBold} onClick={() => handleWrap('**')}>
                        <Bold className='size-3.5' />
                    </EditorToolbarButton>
                    <EditorToolbarButton label={text.italic} shortcut='Ctrl+I' isActive={activeStyles.isItalic} onClick={() => handleWrap('*')}>
                        <Italic className='size-3.5' />
                    </EditorToolbarButton>
                    <EditorToolbarButton
                        label={text.underline}
                        shortcut='Ctrl+U'
                        isActive={activeStyles.isUnderline}
                        onClick={() => handleWrap('<u>', '</u>')}>
                        <Underline className='size-3.5' />
                    </EditorToolbarButton>
                    <EditorToolbarButton
                        label={text.strikethrough}
                        shortcut='Ctrl+D'
                        isActive={activeStyles.isStrikethrough}
                        onClick={() => handleWrap('~~')}>
                        <Strikethrough className='size-3.5' />
                    </EditorToolbarButton>
                    <EditorToolbarButton label={text.inlineCode} isActive={activeStyles.isInlineCode} onClick={() => handleWrap('`')}>
                        <Code className='size-3.5' />
                    </EditorToolbarButton>
                    <EditorToolbarButton
                        label={text.codeBlock}
                        isActive={activeStyles.isCodeBlock}
                        onClick={() => handleWrap('\n```ts\n', '\n```\n')}>
                        <FileCode2 className='size-3.5' />
                    </EditorToolbarButton>
                    <EditorToolbarButton
                        label={text.link}
                        isActive={isLinkBarOpen}
                        onClick={() => {
                            refreshSelectionState()
                            setIsLinkBarOpen((prev) => !prev)
                        }}>
                        <Link2 className='size-3.5' />
                    </EditorToolbarButton>
                    <EditorToolbarButton
                        label={text.image}
                        isDisabled={isUploadingImage}
                        onClick={() => {
                            refreshSelectionState()
                            fileInputRef.current?.click()
                        }}>
                        <ImagePlus className='size-3.5' />
                    </EditorToolbarButton>
                </div>

                <div className='flex h-full shrink-0 items-stretch border-s border-border'>
                    <Button
                        type='button'
                        variant={viewMode === 'write' ? 'default' : 'ghost'}
                        size='bar-sm'
                        aria-label={text.write}
                        aria-pressed={viewMode === 'write'}
                        onClick={() => setViewMode('write')}
                        className='border-e border-border'>
                        <PenLine className='size-3' />
                        <span className='hidden sm:inline'>{text.write}</span>
                    </Button>
                    <Button
                        type='button'
                        variant={viewMode === 'split' ? 'default' : 'ghost'}
                        size='bar-sm'
                        aria-label={text.split}
                        aria-pressed={viewMode === 'split'}
                        onClick={() => setViewMode('split')}
                        className='border-e border-border'>
                        <Columns2 className='size-3' />
                        <span className='hidden sm:inline'>{text.split}</span>
                    </Button>
                    <Button
                        type='button'
                        variant={viewMode === 'preview' ? 'default' : 'ghost'}
                        size='bar-sm'
                        aria-label={text.preview}
                        aria-pressed={viewMode === 'preview'}
                        onClick={() => setViewMode('preview')}>
                        <Eye className='size-3' />
                        <span className='hidden sm:inline'>{text.preview}</span>
                    </Button>
                </div>
            </div>

            {isLinkBarOpen && (
                <form onSubmit={handleInsertLinkSubmit} className='flex items-center gap-2 border-b border-border bg-muted/20 px-3 py-2'>
                    <Input
                        value={linkUrl}
                        onChange={(event) => setLinkUrl(event.target.value)}
                        placeholder='https://example.com'
                        aria-label={text.linkUrl}
                        className='flex-1 font-mono text-xs'
                    />
                    <Button type='submit' size='default' variant='signal'>
                        {text.applyLink}
                    </Button>
                    <Button type='button' size='default' variant='outline' onClick={() => setIsLinkBarOpen(false)}>
                        {text.cancelLink}
                    </Button>
                </form>
            )}

            <div className={cn('grid min-w-0 flex-1 grid-cols-1', viewMode === 'split' && 'md:grid-cols-2')}>
                {viewMode !== 'preview' && (
                    <div
                        className={cn(
                            'relative flex flex-col bg-background',
                            viewMode === 'split' && 'border-b border-border md:border-e md:border-b-0',
                        )}>
                        {!currentValue && (
                            <span aria-hidden='true' className='pointer-events-none absolute inset-s-3 top-3 font-mono text-xs text-muted-foreground'>
                                {text.placeholder}
                            </span>
                        )}
                        <div
                            ref={editableRef}
                            role='textbox'
                            aria-multiline='true'
                            aria-label={text.textbox}
                            contentEditable
                            suppressContentEditableWarning
                            onInput={handleInput}
                            onKeyDown={handleKeyDown}
                            onKeyUp={refreshSelectionState}
                            onMouseUp={refreshSelectionState}
                            onCompositionStart={() => {
                                isComposingRef.current = true
                            }}
                            onCompositionEnd={() => {
                                isComposingRef.current = false
                                handleInput()
                            }}
                            className={cn(
                                'w-full flex-1 p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap text-foreground focus-visible:-outline-offset-1',
                                minHeightClassName,
                            )}
                        />
                    </div>
                )}

                {viewMode !== 'write' && (
                    <div className={cn('overflow-y-auto bg-card p-4', minHeightClassName)}>
                        {currentValue.trim() ? (
                            <Markdown content={currentValue} labels={markdownText} />
                        ) : (
                            <p className='text-xs text-muted-foreground'>{text.emptyPreviewMessage}</p>
                        )}
                    </div>
                )}
            </div>

            <div className='flex h-8 shrink-0 items-center justify-between border-t border-border bg-muted/20 px-3 text-2xs text-muted-foreground'>
                <span className='font-mono'>MARKDOWN · GFM</span>
                <div className='flex items-center gap-3 font-mono tabular-nums'>
                    <span>{formatLabelParts(text.lineCount, { count: lineCount })}</span>
                    <span>{formatLabelParts(text.characterCount, { count: charCount })}</span>
                </div>
            </div>
        </div>
    )
}
