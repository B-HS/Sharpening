'use client'

import { ArrowLeft, RotateCcw } from 'lucide-react'
import { useState, type FC } from 'react'
import { toast } from 'sonner'
import { MEMO_REVISIONS } from '@entities/memo/memo.constant'
import { diffMemoBlocks } from '@entities/memo/memo-diff'
import { MemoDiffRow } from '@features/memo-workspace/memo-diff-row'
import { MemoIconCell } from '@features/memo-workspace/memo-icon-cell.client'
import { MemoPane } from '@features/memo-workspace/memo-pane'
import { MemoSectionBar } from '@features/memo-workspace/memo-section-bar'
import { useMemoStore } from '@features/memo-workspace/memo-store-context.client'
import { MemoTime } from '@features/memo-workspace/memo-time'
import { cn } from '@shared/lib/cn'
import { Button } from '@shared/ui/button'
import { Label } from '@shared/ui/label'
import { Switch } from '@shared/ui/switch'

const FILTER_ID = 'memo-history-changed-only'

type MemoHistoryDocumentProps = {
    hasListButton: boolean
}

export const MemoHistoryDocument: FC<MemoHistoryDocumentProps> = ({ hasListButton }) => {
    const [isChangedOnly, setIsChangedOnly] = useState(false)

    const { selectedMemo, revisionId, setRevisionId, setStage, updateBlocks } = useMemoStore()
    const revisions = MEMO_REVISIONS.filter((revision) => revision.memoId === selectedMemo?.id)
    const revisionIndex = revisions.findIndex((revision) => revision.id === revisionId)
    const revision = revisions[revisionIndex]

    if (!revision) return null

    const previous = revisions[revisionIndex + 1]
    const rows = diffMemoBlocks(previous?.blocks ?? [], revision.blocks)
    const visibleRows = isChangedOnly ? rows.filter((row) => row.kind !== 'same') : rows
    const addedCount = rows.filter((row) => row.kind === 'added').length
    const removedCount = rows.filter((row) => row.kind === 'removed').length

    const handleRestore = () => {
        updateBlocks(revision.blocks)
        setRevisionId(null)
        toast.success(`${revision.timeLabel} 시점으로 되돌렸습니다`)
    }

    return (
        <MemoPane
            label='이력의 메모'
            lead={
                <MemoIconCell
                    label='이력 목록으로'
                    onClick={() => setStage('list')}
                    className={cn('border-s-0 border-e', !hasListButton && 'md:hidden')}>
                    <ArrowLeft />
                </MemoIconCell>
            }
            title={
                <p className='flex min-w-0 items-center gap-1.5 text-xs'>
                    <span className='truncate leading-normal font-medium max-md:hidden'>{selectedMemo?.title}</span>
                    <MemoTime label={revision.timeLabel} />
                </p>
            }
            actions={
                <Button type='button' size='bar' onClick={handleRestore}>
                    <RotateCcw />이 시점으로 되돌리기
                </Button>
            }
            toolbar={
                <MemoSectionBar title={previous ? `${previous.timeLabel} 와 견준 것` : '처음 쓴 글'}>
                    <span className='min-w-0 truncate text-2xs leading-normal text-muted-foreground tabular-nums'>
                        더한 줄 {addedCount}개, 지운 줄 {removedCount}개
                    </span>
                    <span className='ms-auto flex shrink-0 items-center gap-2'>
                        <Label htmlFor={FILTER_ID} className='text-2xs text-muted-foreground'>
                            바뀐 것만
                        </Label>
                        <Switch id={FILTER_ID} checked={isChangedOnly} onCheckedChange={setIsChangedOnly} />
                    </span>
                </MemoSectionBar>
            }
            status='되돌려도 이력은 그대로 남습니다'>
            <ul className='flex w-full max-w-4xl flex-col gap-1 px-4 py-4 md:px-6 md:py-6'>
                {visibleRows.map((row) => (
                    <MemoDiffRow key={`${row.kind}-${row.block.id}`} row={row} />
                ))}
            </ul>
        </MemoPane>
    )
}
