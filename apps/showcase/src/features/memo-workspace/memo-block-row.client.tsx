'use client'

import { useId, useState, type FC, type KeyboardEvent, type Ref } from 'react'
import type { MemoBlock, MemoBlockKind } from '@entities/memo/memo.type'
import { listMemoSlashKinds, readMemoSlashQuery } from '@entities/memo/memo-block'
import { MemoBlockFrame } from '@features/memo-workspace/memo-block-frame'
import { MemoBlockHandle, type MemoBlockHandleAction } from '@features/memo-workspace/memo-block-handle.client'
import { MemoBlockMenu } from '@features/memo-workspace/memo-block-menu.client'
import { MemoTextField } from '@features/memo-workspace/memo-text-field.client'
import { cn } from '@shared/lib/cn'

const INDENT_PX = 24
const FOCUS_LINE_GAP_PX = 8
const EMPTY_PLACEHOLDER = "글을 쓰거나 '/' 로 블록 넣기"

type MemoBlockRowProps = {
    ref: Ref<HTMLDivElement>
    block: MemoBlock
    position: number
    isActive: boolean
    isFirst: boolean
    isLast: boolean
    dropEdge: 'before' | 'after' | null
    onFocus: () => void
    onTextChange: (text: string) => void
    onCheckedChange: (isChecked: boolean) => void
    onKindSelect: (kind: MemoBlockKind) => void
    onSplit: (caret: number) => void
    onMerge: () => void
    onLeave: (step: number) => void
    onMove: (step: number) => void
    onHandleAction: (action: MemoBlockHandleAction) => void
    onDragMove: (clientY: number) => void
    onDragEnd: (isDropped: boolean) => void
}

export const MemoBlockRow: FC<MemoBlockRowProps> = ({
    ref,
    block,
    position,
    isActive,
    isFirst,
    isLast,
    dropEdge,
    onFocus,
    onTextChange,
    onCheckedChange,
    onKindSelect,
    onSplit,
    onMerge,
    onLeave,
    onMove,
    onHandleAction,
    onDragMove,
    onDragEnd,
}) => {
    const listboxId = useId()
    const [activeIndex, setActiveIndex] = useState(0)
    const [dismissedText, setDismissedText] = useState<string | null>(null)

    const slashQuery = readMemoSlashQuery(block.text)
    const slashKinds = slashQuery === null ? [] : listMemoSlashKinds(slashQuery)
    const isMenuOpen = isActive && slashKinds.length > 0 && dismissedText !== block.text
    const menuIndex = Math.min(activeIndex, slashKinds.length - 1)

    const handleMenuKeyDown = (event: KeyboardEvent) => {
        switch (event.key) {
            case 'ArrowDown':
                setActiveIndex((menuIndex + 1) % slashKinds.length)
                break
            case 'ArrowUp':
                setActiveIndex((menuIndex - 1 + slashKinds.length) % slashKinds.length)
                break
            case 'Enter':
                onKindSelect(slashKinds[menuIndex].kind)
                break
            case 'Escape':
                setDismissedText(block.text)
                break
            default:
                return
        }

        event.preventDefault()
        event.stopPropagation()
    }

    const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.nativeEvent.isComposing) return

        if (isMenuOpen) {
            handleMenuKeyDown(event)
            return
        }

        const { selectionStart, selectionEnd } = event.currentTarget
        const isCollapsed = selectionStart === selectionEnd
        const isVerticalArrow = event.key === 'ArrowUp' || event.key === 'ArrowDown'
        const step = event.key === 'ArrowUp' ? -1 : 1

        if (isVerticalArrow && event.altKey) {
            event.preventDefault()
            onMove(step)
            return
        }

        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault()
            onSplit(selectionStart)
            return
        }

        if (event.key === 'Backspace' && isCollapsed && selectionStart === 0) {
            event.preventDefault()
            onMerge()
            return
        }

        const isAtEdge = isCollapsed && selectionStart === (step < 0 ? 0 : block.text.length)

        if (isVerticalArrow && !event.shiftKey && isAtEdge && !(step < 0 ? isFirst : isLast)) {
            event.preventDefault()
            onLeave(step)
        }
    }

    return (
        <div
            ref={ref}
            data-slot='memo-block'
            data-kind={block.kind}
            style={{ marginInlineStart: `${block.indent * INDENT_PX - FOCUS_LINE_GAP_PX}px` }}
            className='group/block relative border-s border-transparent ps-1.75 has-[textarea:focus-visible]:border-ring'>
            <div
                className={cn(
                    'absolute -inset-s-6 top-0 flex h-6 w-6 items-center max-md:hidden',
                    block.kind === 'heading' && 'top-3',
                    block.kind === 'quote' && 'top-1.5',
                )}>
                <MemoBlockHandle
                    label={`${position}번째`}
                    isActive={isActive}
                    isFirst={isFirst}
                    isLast={isLast}
                    onAction={onHandleAction}
                    onDragMove={onDragMove}
                    onDragEnd={onDragEnd}
                />
            </div>
            <MemoBlockFrame block={block} onCheckedChange={onCheckedChange}>
                {block.kind !== 'divider' && (
                    <MemoTextField
                        value={block.text}
                        aria-label={`${position}번째 줄`}
                        placeholder={isActive ? EMPTY_PLACEHOLDER : undefined}
                        enterKeyHint='enter'
                        role={isMenuOpen ? 'combobox' : undefined}
                        aria-expanded={isMenuOpen ? true : undefined}
                        aria-controls={isMenuOpen ? listboxId : undefined}
                        aria-activedescendant={isMenuOpen ? `${listboxId}-${slashKinds[menuIndex].kind}` : undefined}
                        onFocus={onFocus}
                        onChange={(event) => {
                            setActiveIndex(0)
                            setDismissedText(null)
                            onTextChange(event.target.value)
                        }}
                        onKeyDown={handleKeyDown}
                    />
                )}
            </MemoBlockFrame>
            {isMenuOpen && (
                <MemoBlockMenu
                    listboxId={listboxId}
                    kinds={slashKinds}
                    activeIndex={menuIndex}
                    onActiveIndexChange={setActiveIndex}
                    onSelect={onKindSelect}
                    onDismiss={() => setDismissedText(block.text)}
                />
            )}
            {dropEdge && (
                <span
                    aria-hidden='true'
                    data-slot='memo-drop-line'
                    className={cn('pointer-events-none absolute inset-x-0 h-px bg-signal', dropEdge === 'before' ? '-top-0.75' : '-bottom-0.75')}
                />
            )}
        </div>
    )
}
