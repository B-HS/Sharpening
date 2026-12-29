'use client'

import { ArrowLeft, X } from 'lucide-react'
import type { FC } from 'react'
import { MEMO_AUTHOR, MEMO_REVISIONS } from '@entities/memo/memo.constant'
import { MemoIconCell } from '@features/memo-workspace/memo-icon-cell.client'
import { MemoPane } from '@features/memo-workspace/memo-pane'
import { MemoSectionBar } from '@features/memo-workspace/memo-section-bar'
import { useMemoStore } from '@features/memo-workspace/memo-store-context.client'
import { MemoTime } from '@features/memo-workspace/memo-time'
import { cn } from '@shared/lib/cn'

export const MemoHistoryList: FC = () => {
    const { selectedMemo, revisionId, setRevisionId, setStage } = useMemoStore()
    const revisions = MEMO_REVISIONS.filter((revision) => revision.memoId === selectedMemo?.id)

    const handleClose = () => {
        setRevisionId(null)
        setStage('memo')
    }

    return (
        <MemoPane
            label='편집 이력'
            lead={
                <MemoIconCell label='메모로 돌아가기' onClick={handleClose} className='border-s-0 border-e md:hidden'>
                    <ArrowLeft />
                </MemoIconCell>
            }
            title={<h2 className='truncate text-sm leading-normal font-semibold'>편집 이력</h2>}
            actions={
                <MemoIconCell label='이력 닫기' onClick={handleClose} className='max-md:hidden'>
                    <X />
                </MemoIconCell>
            }
            status={
                <>
                    시점 <span className='font-mono text-foreground'>{revisions.length}</span>개
                </>
            }>
            <MemoSectionBar title='오늘' count={revisions.length} />
            <ul>
                {revisions.map((revision) => (
                    <li key={revision.id} className='flex h-14 shrink-0 items-stretch border-b border-border bg-card text-xs'>
                        <button
                            type='button'
                            aria-current={revision.id === revisionId ? 'true' : undefined}
                            onClick={() => {
                                setRevisionId(revision.id)
                                setStage('memo')
                            }}
                            className={cn(
                                'flex min-w-0 flex-1 flex-col justify-center gap-0.5 px-3 text-start transition-colors outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset',
                                revision.id === revisionId ? 'bg-foreground/8' : 'hover:bg-muted/60',
                            )}>
                            <span className='flex items-center gap-2'>
                                <span className='min-w-0 flex-1 truncate leading-normal font-medium'>{revision.summary}</span>
                                <MemoTime label={revision.timeLabel} />
                            </span>
                            <span className='text-2xs leading-normal text-muted-foreground'>{MEMO_AUTHOR}</span>
                        </button>
                    </li>
                ))}
            </ul>
        </MemoPane>
    )
}
