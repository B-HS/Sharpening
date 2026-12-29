'use client'

import type { FC } from 'react'
import type { Memo } from '@entities/memo/memo.type'
import { readMemoTitle } from '@entities/memo/memo-search'
import { MemoBlockView } from '@features/memo-workspace/memo-block-view'
import { useMemoStore } from '@features/memo-workspace/memo-store-context.client'
import { MemoTime } from '@features/memo-workspace/memo-time'
import { Button } from '@shared/ui/button'

type MemoPeekPanelProps = {
    memo: Memo
}

export const MemoPeekPanel: FC<MemoPeekPanelProps> = ({ memo }) => {
    const { openMemo } = useMemoStore()

    return (
        <>
            <div className='relative flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto p-4'>
                <h3 className='pb-2 text-lg leading-snug font-semibold tracking-tight'>{readMemoTitle(memo)}</h3>
                {memo.blocks.map((block) => (
                    <MemoBlockView key={block.id} block={block} />
                ))}
            </div>
            <div data-slot='bottom-bar' className='flex h-sub-bar shrink-0 items-stretch justify-between border-t border-border'>
                <span className='flex items-center px-3 text-2xs text-muted-foreground'>
                    <span>
                        마지막 수정 <MemoTime label={memo.editedLabel} />
                    </span>
                </span>
                <Button type='button' variant='ghost' size='bar' onClick={() => openMemo(memo.id)} className='border-s border-border'>
                    이 메모 열기
                </Button>
            </div>
        </>
    )
}
