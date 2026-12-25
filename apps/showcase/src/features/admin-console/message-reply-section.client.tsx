'use client'

import type { FC } from 'react'
import { Reply } from 'lucide-react'
import { ADMIN_HEAD_BAR_CLASS, ADMIN_PANE_COUNT_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { ADMIN_OPERATOR } from '@entities/admin-console/admin-console.constant'
import { MessageReplyForm } from '@features/admin-console/message-reply-form.client'
import { useMessageStore } from '@features/admin-console/message-store-context.client'
import { Empty } from '@shared/ui/empty'
import { Typography } from '@shared/ui/typography'

const REPLIES_HEADING_ID = 'message-replies-heading'

type MessageReplySectionProps = {
    messageId: string
    recipientEmail: string
}

export const MessageReplySection: FC<MessageReplySectionProps> = ({ messageId, recipientEmail }) => {
    const { repliesByMessageId, replyDraftByMessageId } = useMessageStore()
    const replies = repliesByMessageId[messageId] ?? []
    const isComposerOpen = replyDraftByMessageId[messageId]?.isOpen ?? false

    return (
        <>
            {replies.length > 0 && (
                <section aria-labelledby={REPLIES_HEADING_ID} className='border-b border-border bg-card'>
                    <div className={ADMIN_HEAD_BAR_CLASS}>
                        <h2 id={REPLIES_HEADING_ID} className='flex items-center gap-2 px-3 text-xs font-semibold'>
                            보낸 답장 <span className={ADMIN_PANE_COUNT_CLASS}>{replies.length}</span>
                        </h2>
                    </div>
                    <ul>
                        {replies.map((reply) => (
                            <li
                                key={reply.id}
                                id={reply.id}
                                tabIndex={-1}
                                className='-mt-px border-t border-border px-3 py-4 first:mt-0 first:border-t-0 last:pb-3.75 focus-visible:-outline-offset-1'>
                                <div className='flex items-center gap-2'>
                                    <span className='text-xs leading-4 font-semibold'>{ADMIN_OPERATOR.name}</span>
                                    <time
                                        dateTime={reply.sentAt.replace(' ', 'T')}
                                        className='font-mono text-2xs leading-4 text-muted-foreground tabular-nums'>
                                        {reply.sentAt}
                                    </time>
                                </div>
                                <Typography variant='doc' className='mt-2 max-w-2xl wrap-anywhere whitespace-pre-wrap'>
                                    {reply.body}
                                </Typography>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
            {isComposerOpen && <MessageReplyForm messageId={messageId} recipientEmail={recipientEmail} />}
            {replies.length === 0 && !isComposerOpen && (
                <Empty icon={<Reply className='size-6' />} title='보낸 답장이 없습니다' className='hidden flex-1 3xl:flex' />
            )}
        </>
    )
}
