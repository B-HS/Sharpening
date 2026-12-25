import Link from 'next/link'
import type { FC } from 'react'
import { Paperclip } from 'lucide-react'
import {
    ADMIN_HEAD_BAR_CLASS,
    ADMIN_PANE_COUNT_CLASS,
    ADMIN_PANE_TITLE_CLASS,
    ADMIN_ROW_CLASS,
} from '@entities/admin-console/admin-console-layout.constant'
import { ADMIN_ROUTE } from '@entities/admin-console/admin-console.constant'
import type { AdminMessage } from '@entities/admin-console/admin-console.type'
import { ADMIN_MEMBERS } from '@entities/admin-console/admin-member.constant'
import { MESSAGE_DETAIL_TITLE_ID } from '@features/admin-console/message-detail-element-id.constant'
import { MessageDetailGate } from '@features/admin-console/message-detail-gate.client'
import { MessageDetailPager } from '@features/admin-console/message-detail-pager.client'
import { MessageDetailPosition } from '@features/admin-console/message-detail-position.client'
import { MessageHeaderActions } from '@features/admin-console/message-header-actions.client'
import { MessageReplyButton } from '@features/admin-console/message-reply-button.client'
import { MessageReplySection } from '@features/admin-console/message-reply-section.client'
import { MessageStateBadges } from '@features/admin-console/message-state-badges.client'
import { cn } from '@shared/lib/cn'
import { Typography } from '@shared/ui/typography'
import { AdminBottomBar } from '@widgets/admin-console/admin-bottom-bar'
import { AdminPane } from '@widgets/admin-console/admin-pane'
import { MessageDetailLayout } from '@widgets/admin-console/message-detail-layout'
import { MessageDetailSkeleton } from '@widgets/admin-console/message-detail-skeleton'

const ATTACHMENTS_HEADING_ID = 'message-attachments-heading'

type MessageDetailScreenProps = {
    message: AdminMessage
}

export const MessageDetailScreen: FC<MessageDetailScreenProps> = ({ message }) => {
    const sender = ADMIN_MEMBERS.find(({ email }) => email === message.senderEmail)
    const recipientsLabel = message.recipientEmails.join(', ')

    return (
        <AdminPane
            label='메시지 본문'
            back={{ href: ADMIN_ROUTE.messages, label: '메시지 목록으로', isBelowLgOnly: true }}
            title={
                <h1 id={MESSAGE_DETAIL_TITLE_ID} tabIndex={-1} className={ADMIN_PANE_TITLE_CLASS}>
                    {message.subject}
                </h1>
            }
            actions={<MessageHeaderActions messageId={message.id} />}
            bottomBar={
                <AdminBottomBar
                    status={<MessageDetailPosition messageId={message.id} />}
                    actions={
                        <>
                            <MessageDetailPager messageId={message.id} />
                            <MessageReplyButton messageId={message.id} />
                        </>
                    }
                />
            }>
            <MessageDetailGate
                messageId={message.id}
                skeleton={
                    <MessageDetailSkeleton subject={message.subject} paragraphs={message.paragraphs} attachmentCount={message.attachments.length} />
                }>
                <MessageDetailLayout
                    subject={message.subject}
                    sender={
                        <div className='flex h-full min-w-0 flex-1 flex-wrap gap-x-2 overflow-hidden leading-5'>
                            {sender ? (
                                <Link
                                    href={`${ADMIN_ROUTE.members}/${sender.id}`}
                                    title={`${message.senderName} (${message.senderEmail})`}
                                    className='max-w-full truncate font-semibold underline decoration-border underline-offset-4 hover:decoration-foreground focus-visible:-outline-offset-1'>
                                    {message.senderName}
                                </Link>
                            ) : (
                                <span className='font-semibold'>{message.senderName}</span>
                            )}
                            <span title={message.senderEmail} className='min-w-24 flex-1 truncate text-muted-foreground'>
                                {message.senderEmail}
                            </span>
                        </div>
                    }
                    recipients={
                        <span title={recipientsLabel} className='min-w-0 truncate leading-normal'>
                            {recipientsLabel}
                        </span>
                    }
                    receivedAt={
                        <>
                            <time dateTime={message.receivedAt.replace(' ', 'T')} className='shrink-0 font-mono tabular-nums'>
                                {message.receivedAt}
                            </time>
                            <MessageStateBadges messageId={message.id} />
                        </>
                    }
                    body={message.paragraphs.map((paragraph) => (
                        <Typography key={paragraph} variant='doc' className='wrap-anywhere'>
                            {paragraph}
                        </Typography>
                    ))}>
                    {message.attachments.length > 0 && (
                        <section aria-labelledby={ATTACHMENTS_HEADING_ID}>
                            <div className={ADMIN_HEAD_BAR_CLASS}>
                                <h2 id={ATTACHMENTS_HEADING_ID} className='flex items-center gap-2 px-3 text-xs font-semibold'>
                                    첨부 <span className={ADMIN_PANE_COUNT_CLASS}>{message.attachments.length}</span>
                                </h2>
                            </div>
                            <ul>
                                {message.attachments.map((attachment) => (
                                    <li key={attachment.id} className={cn(ADMIN_ROW_CLASS.single, 'last:border-b')}>
                                        <div className='flex min-w-0 flex-1 items-center gap-2 px-3'>
                                            <Paperclip aria-hidden='true' className='block size-3.5 shrink-0 text-muted-foreground' />
                                            <span className='min-w-0 flex-1 truncate leading-normal'>{attachment.name}</span>
                                            <span className='w-12 shrink-0 font-mono text-2xs text-muted-foreground'>{attachment.kindLabel}</span>
                                            <span className='w-14 shrink-0 text-end font-mono text-2xs text-muted-foreground tabular-nums'>
                                                {attachment.sizeLabel}
                                            </span>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                    <MessageReplySection messageId={message.id} recipientEmail={message.senderEmail} />
                </MessageDetailLayout>
            </MessageDetailGate>
        </AdminPane>
    )
}
