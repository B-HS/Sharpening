'use client'

import { ArrowLeft, FileText, Search, SquarePen } from 'lucide-react'
import { useState, type FC } from 'react'
import { flushSync } from 'react-dom'
import { MEMO_GROUPS } from '@entities/memo/memo.constant'
import type { Memo } from '@entities/memo/memo.type'
import { MemoIconCell } from '@features/memo-workspace/memo-icon-cell.client'
import { MemoListItem } from '@features/memo-workspace/memo-list-item.client'
import { MemoMoveDialog } from '@features/memo-workspace/memo-move-dialog.client'
import { MemoPane } from '@features/memo-workspace/memo-pane'
import { MemoSectionBar } from '@features/memo-workspace/memo-section-bar'
import { useMemoStore } from '@features/memo-workspace/memo-store-context.client'
import { MEMO_TITLE_ELEMENT_ID } from '@features/memo-workspace/memo-title-element-id.constant'
import { Button } from '@shared/ui/button'
import { Empty } from '@shared/ui/empty'

const createSections = (memos: readonly Memo[]) =>
    [
        { id: 'pinned', label: '고정', memos: memos.filter((memo) => memo.isPinned) },
        ...MEMO_GROUPS.map(({ id, label }) => ({ id, label, memos: memos.filter((memo) => !memo.isPinned && memo.group === id) })),
    ].filter((section) => section.memos.length > 0)

export const MemoListPane: FC = () => {
    const [swipedMemoId, setSwipedMemoId] = useState<string | null>(null)
    const [movingMemo, setMovingMemo] = useState<Memo | null>(null)

    const { visibleMemos, folderName, createMemo, setStage, setSearchOpen } = useMemoStore()

    const handleCreate = () => {
        flushSync(createMemo)
        document.getElementById(MEMO_TITLE_ELEMENT_ID)?.focus()
    }

    return (
        <MemoPane
            label='메모 목록'
            lead={
                <MemoIconCell label='폴더 보기' onClick={() => setStage('folders')} className='border-s-0 border-e md:hidden'>
                    <ArrowLeft />
                </MemoIconCell>
            }
            title={<h2 className='truncate text-sm leading-normal font-semibold'>{folderName}</h2>}
            actions={
                <MemoIconCell label='메모 찾기' onClick={() => setSearchOpen(true)} className='md:hidden'>
                    <Search />
                </MemoIconCell>
            }
            status={
                <>
                    메모 <span className='font-mono text-foreground'>{visibleMemos.length}</span>개
                </>
            }
            bottomActions={
                <Button type='button' size='bar' onClick={handleCreate} className='max-md:min-w-28'>
                    <SquarePen />새 메모
                </Button>
            }>
            {visibleMemos.length === 0 && (
                <Empty
                    icon={<FileText className='size-5' />}
                    title='메모가 없습니다'
                    description='아래의 새 메모로 시작하거나 다른 폴더에서 옮겨 오세요.'
                    className='flex-1 bg-background'
                />
            )}
            {createSections(visibleMemos).map((section) => (
                <section key={section.id} aria-label={section.label}>
                    <MemoSectionBar title={section.label} count={section.memos.length} />
                    <ul>
                        {section.memos.map((memo) => (
                            <MemoListItem
                                key={memo.id}
                                memo={memo}
                                isSwipeOpen={swipedMemoId === memo.id}
                                onSwipeOpenChange={(isOpen) => setSwipedMemoId(isOpen ? memo.id : null)}
                                onMove={() => setMovingMemo(memo)}
                            />
                        ))}
                    </ul>
                </section>
            ))}
            <MemoMoveDialog memo={movingMemo} onClose={() => setMovingMemo(null)} />
        </MemoPane>
    )
}
