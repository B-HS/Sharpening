'use client'

import { ArrowLeft, FileText, History, MessageSquare, Pin } from 'lucide-react'
import { useRef, useState, type FC, type FocusEvent } from 'react'
import { flushSync } from 'react-dom'
import type { MemoBlock, MemoBlockKind } from '@entities/memo/memo.type'
import { MEMO_FOLDERS, MEMO_REVISIONS } from '@entities/memo/memo.constant'
import { applyMemoBlockKind, countMemoCharacters, indentMemoBlock, moveMemoBlock } from '@entities/memo/memo-block'
import { readMemoTitle } from '@entities/memo/memo-search'
import { MemoBlockToolbar } from '@features/memo-workspace/memo-block-toolbar.client'
import { MemoEditorBody } from '@features/memo-workspace/memo-editor-body.client'
import { MemoIconCell } from '@features/memo-workspace/memo-icon-cell.client'
import { MemoPane } from '@features/memo-workspace/memo-pane'
import { useMemoStore } from '@features/memo-workspace/memo-store-context.client'
import { MemoTime } from '@features/memo-workspace/memo-time'
import { cn } from '@shared/lib/cn'
import { Empty } from '@shared/ui/empty'

type MemoEditorPaneProps = {
    hasListButton: boolean
}

export const MemoEditorPane: FC<MemoEditorPaneProps> = ({ hasListButton }) => {
    const rowRefs = useRef(new Map<string, HTMLDivElement>())

    const [isEditing, setIsEditing] = useState(false)

    const { selectedMemo, comments, panel, activeBlockId, setPanel, setRevisionId, setStage, updateMemo, updateBlocks } = useMemoStore()

    const listButton = (
        <MemoIconCell label='목록으로' onClick={() => setStage('list')} className={cn('border-s-0 border-e', !hasListButton && 'md:hidden')}>
            <ArrowLeft />
        </MemoIconCell>
    )

    if (selectedMemo === null) {
        return (
            <MemoPane label='메모 본문' lead={listButton} status='고른 메모 없음'>
                <Empty
                    icon={<FileText className='size-5' />}
                    title='고른 메모가 없습니다'
                    description='목록에서 메모를 고르세요.'
                    className='flex-1'
                />
            </MemoPane>
        )
    }

    const { blocks } = selectedMemo
    const activeIndex = blocks.findIndex((block) => block.id === activeBlockId)
    const activeBlock = blocks[activeIndex] ?? null
    const memoFolderName = MEMO_FOLDERS.find((folder) => folder.id === selectedMemo.folderId)?.name
    const latestRevision = MEMO_REVISIONS.find((revision) => revision.memoId === selectedMemo.id)
    const isCommentsOpen = panel?.kind === 'comments'

    const updateKeepingFocus = (blockId: string, nextBlocks: readonly MemoBlock[]) => {
        const field = rowRefs.current.get(blockId)?.querySelector('textarea')
        const caret = field?.selectionStart ?? 0
        const hadFocus = field !== null && field === document.activeElement

        flushSync(() => updateBlocks(nextBlocks))

        if (!hadFocus) return

        const nextField = rowRefs.current.get(blockId)?.querySelector('textarea')

        nextField?.focus()
        nextField?.setSelectionRange(caret, caret)
    }

    const handleKindToggle = (kind: MemoBlockKind) => {
        if (!activeBlock) return

        updateKeepingFocus(
            activeBlock.id,
            applyMemoBlockKind(blocks, activeBlock.id, activeBlock.kind === kind ? 'text' : kind, crypto.randomUUID()).blocks,
        )
    }

    const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setIsEditing(false)
    }

    const toolbarProps = {
        block: activeBlock,
        isFirst: activeIndex === 0,
        isLast: activeIndex === blocks.length - 1,
        onKindToggle: handleKindToggle,
        onIndent: (step: number) => activeBlock && updateKeepingFocus(activeBlock.id, indentMemoBlock(blocks, activeBlock.id, step)),
        onMove: (step: number) => activeBlock && updateKeepingFocus(activeBlock.id, moveMemoBlock(blocks, activeBlock.id, activeIndex + step)),
    }

    return (
        <div onFocus={(event) => event.target instanceof HTMLTextAreaElement && setIsEditing(true)} onBlur={handleBlur} className='contents'>
            <MemoPane
                label='메모 본문'
                lead={listButton}
                title={
                    <p className='flex min-w-0 items-center gap-1.5 text-xs'>
                        <span className='shrink-0 text-muted-foreground max-md:hidden'>{memoFolderName}</span>
                        <span aria-hidden='true' className='text-muted-foreground max-md:hidden'>
                            /
                        </span>
                        <span className='truncate leading-normal font-medium'>{readMemoTitle(selectedMemo)}</span>
                    </p>
                }
                actions={
                    <>
                        <MemoIconCell
                            label='고정'
                            aria-pressed={selectedMemo.isPinned}
                            onClick={() => updateMemo(selectedMemo.id, { isPinned: !selectedMemo.isPinned })}>
                            <Pin />
                        </MemoIconCell>
                        <MemoIconCell
                            label={`댓글 ${comments.length}개`}
                            aria-pressed={isCommentsOpen}
                            onClick={() => setPanel(isCommentsOpen ? null : { kind: 'comments' })}>
                            <MessageSquare />
                        </MemoIconCell>
                        <MemoIconCell
                            label='편집 이력'
                            disabled={latestRevision === undefined}
                            onClick={() => latestRevision && setRevisionId(latestRevision.id)}>
                            <History />
                        </MemoIconCell>
                    </>
                }
                toolbar={<MemoBlockToolbar variant='top' {...toolbarProps} />}
                status={
                    <span className='flex items-center gap-2'>
                        <span>
                            글자 <span className='font-mono text-foreground'>{countMemoCharacters(blocks)}</span>자
                        </span>
                        <span>
                            마지막 수정 <MemoTime label={selectedMemo.editedLabel} />
                        </span>
                    </span>
                }
                phoneBar={
                    isEditing ? (
                        <MemoBlockToolbar
                            variant='keyboard'
                            {...toolbarProps}
                            onKeyboardClose={() => document.activeElement instanceof HTMLElement && document.activeElement.blur()}
                        />
                    ) : undefined
                }>
                <MemoEditorBody memo={selectedMemo} rowRefs={rowRefs} />
            </MemoPane>
        </div>
    )
}
