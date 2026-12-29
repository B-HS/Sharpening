'use client'

import { useState, type FC, type FormEvent } from 'react'
import { useMemoStore } from '@features/memo-workspace/memo-store-context.client'
import { MemoTime } from '@features/memo-workspace/memo-time'
import { Button } from '@shared/ui/button'
import { Empty } from '@shared/ui/empty'
import { Textarea } from '@shared/ui/textarea'

const FIELD_ID = 'memo-comment-field'

export const MemoCommentsPanel: FC = () => {
    const [draft, setDraft] = useState('')

    const { selectedMemo, comments, activeBlockId, addComment } = useMemoStore()
    const blocks = selectedMemo?.blocks ?? []
    const targetBlock = blocks.find((block) => block.id === activeBlockId) ?? blocks[0]
    const commentedBlockIds = [...new Set(comments.map((comment) => comment.blockId))]

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault()

        if (!targetBlock || draft.trim() === '') return

        addComment(targetBlock.id, draft.trim())
        setDraft('')
    }

    return (
        <>
            <div className='relative flex min-h-0 flex-1 flex-col overflow-y-auto'>
                {comments.length === 0 && (
                    <Empty title='댓글이 없습니다' description='줄을 고르고 아래에 첫 댓글을 쓰세요.' className='flex-1 bg-transparent' />
                )}
                {commentedBlockIds.map((blockId) => (
                    <section key={blockId} aria-label='줄에 달린 댓글' className='flex flex-col gap-3 border-b border-border p-3'>
                        <p className='truncate border-s-4 border-border ps-2 text-2xs leading-normal text-muted-foreground'>
                            {blocks.find((block) => block.id === blockId)?.text ?? '지운 줄'}
                        </p>
                        {comments
                            .filter((comment) => comment.blockId === blockId)
                            .map((comment) => (
                                <div key={comment.id} className='flex flex-col gap-1 text-xs'>
                                    <p className='flex items-center justify-between gap-2'>
                                        <span className='truncate leading-normal font-medium'>{comment.author}</span>
                                        <MemoTime label={comment.timeLabel} />
                                    </p>
                                    <p className='leading-5'>{comment.text}</p>
                                </div>
                            ))}
                    </section>
                ))}
            </div>
            <form onSubmit={handleSubmit} className='flex shrink-0 flex-col border-t border-border'>
                <div className='flex flex-col gap-2 p-3'>
                    <label htmlFor={FIELD_ID} className='truncate text-2xs leading-normal text-muted-foreground'>
                        댓글 달 줄: {targetBlock?.text === '' ? '빈 줄' : targetBlock?.text}
                    </label>
                    <Textarea
                        id={FIELD_ID}
                        value={draft}
                        onChange={(event) => setDraft(event.target.value)}
                        placeholder='댓글 쓰기'
                        className='min-h-16 resize-none'
                    />
                </div>
                <div data-slot='bottom-bar' className='flex h-sub-bar shrink-0 items-stretch justify-end border-t border-border'>
                    <Button type='submit' size='bar' disabled={draft.trim() === ''}>
                        댓글 남기기
                    </Button>
                </div>
            </form>
        </>
    )
}
