'use client'

import { FolderInput, ListChecks, PanelRight, Pin, PinOff, Trash2 } from 'lucide-react'
import type { FC } from 'react'
import type { Memo } from '@entities/memo/memo.type'
import { readMemoPreview, readMemoTitle } from '@entities/memo/memo-search'
import { useMemoStore } from '@features/memo-workspace/memo-store-context.client'
import { MemoSwipeRow } from '@features/memo-workspace/memo-swipe-row.client'
import { MemoTime } from '@features/memo-workspace/memo-time'
import { cn } from '@shared/lib/cn'
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from '@shared/ui/context-menu'

type MemoListItemProps = {
    memo: Memo
    isSwipeOpen: boolean
    onSwipeOpenChange: (isOpen: boolean) => void
    onMove: () => void
}

export const MemoListItem: FC<MemoListItemProps> = ({ memo, isSwipeOpen, onSwipeOpenChange, onMove }) => {
    const { selectedMemo, openMemo, setPanel, setStage, updateMemo, removeMemo } = useMemoStore()
    const isSelected = selectedMemo?.id === memo.id
    const checks = memo.blocks.filter((block) => block.kind === 'check')
    const checkedCount = checks.filter((block) => block.isChecked).length

    const handlePinToggle = () => updateMemo(memo.id, { isPinned: !memo.isPinned })

    const handlePeek = () => {
        setStage('memo')
        setPanel({ kind: 'peek', memoId: memo.id })
    }

    return (
        <ContextMenu>
            <ContextMenuTrigger asChild>
                <li data-slot='memo-list-item' className='flex h-14 shrink-0 items-stretch border-b border-border bg-card text-xs'>
                    <MemoSwipeRow
                        isOpen={isSwipeOpen}
                        isPinned={memo.isPinned}
                        onOpenChange={onSwipeOpenChange}
                        onPinToggle={handlePinToggle}
                        onMove={onMove}
                        onRemove={() => removeMemo(memo.id)}>
                        <button
                            type='button'
                            aria-current={isSelected ? 'true' : undefined}
                            onClick={() => openMemo(memo.id)}
                            className={cn(
                                'flex min-w-0 flex-1 flex-col justify-center gap-0.5 px-3 text-start transition-colors outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset',
                                isSelected ? 'bg-foreground/8' : 'hover:bg-muted/60',
                            )}>
                            <span className='flex items-center gap-2'>
                                <span className='min-w-0 flex-1 truncate leading-normal font-medium'>{readMemoTitle(memo)}</span>
                                <MemoTime label={memo.editedLabel} />
                            </span>
                            <span className='flex items-center gap-2 text-2xs text-muted-foreground'>
                                <span className='min-w-0 flex-1 truncate leading-normal'>{readMemoPreview(memo)}</span>
                                {checks.length > 0 && (
                                    <span className='flex shrink-0 items-center gap-1 font-mono tabular-nums'>
                                        <ListChecks aria-hidden='true' className='block size-3.5' />
                                        <span className='sr-only'>끝낸 항목</span>
                                        {checkedCount}/{checks.length}
                                    </span>
                                )}
                            </span>
                        </button>
                    </MemoSwipeRow>
                </li>
            </ContextMenuTrigger>
            <ContextMenuContent>
                <ContextMenuItem disabled={isSelected} onSelect={handlePeek}>
                    <PanelRight />
                    옆에서 보기
                </ContextMenuItem>
                <ContextMenuItem onSelect={handlePinToggle}>
                    {memo.isPinned ? <PinOff /> : <Pin />}
                    {memo.isPinned ? '고정 풀기' : '고정'}
                </ContextMenuItem>
                <ContextMenuItem onSelect={onMove}>
                    <FolderInput />
                    폴더로 옮기기
                </ContextMenuItem>
                <ContextMenuSeparator />
                <ContextMenuItem onSelect={() => removeMemo(memo.id)} className='text-destructive focus:text-destructive'>
                    <Trash2 />
                    지우기
                </ContextMenuItem>
            </ContextMenuContent>
        </ContextMenu>
    )
}
