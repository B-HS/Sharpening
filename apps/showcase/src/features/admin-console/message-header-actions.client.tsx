'use client'

import type { FC } from 'react'
import { Archive, ArchiveRestore, Mail, MailOpen } from 'lucide-react'
import { MessageDeleteDialog } from '@features/admin-console/message-delete-dialog.client'
import { MessageDetailStateMenu } from '@features/admin-console/message-detail-state-menu.client'
import { MessageIconCell } from '@features/admin-console/message-icon-cell.client'
import { useMessageStore } from '@features/admin-console/message-store-context.client'

type MessageHeaderActionsProps = {
    messageId: string
}

export const MessageHeaderActions: FC<MessageHeaderActionsProps> = ({ messageId }) => {
    const { messages, setArchived, setUnread } = useMessageStore()
    const message = messages.find(({ id }) => id === messageId)

    if (!message) {
        return null
    }

    const { isArchived, isUnread, subject } = message
    const ReadIcon = isUnread ? MailOpen : Mail
    const ArchiveIcon = isArchived ? ArchiveRestore : Archive

    return (
        <>
            <MessageIconCell label={isUnread ? '읽음으로 표시' : '안 읽음으로 표시'} onClick={() => setUnread(messageId, !isUnread)}>
                <ReadIcon className='size-4' />
            </MessageIconCell>
            <MessageIconCell label={isArchived ? '보관 해제' : '보관'} onClick={() => setArchived(messageId, !isArchived)}>
                <ArchiveIcon className='size-4' />
            </MessageIconCell>
            <MessageDeleteDialog messageId={messageId} subject={subject} />
            <div className='flex items-stretch max-md:hidden'>
                <MessageDetailStateMenu />
            </div>
        </>
    )
}
