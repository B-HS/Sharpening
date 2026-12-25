'use client'

import type { FC } from 'react'
import { ADMIN_MESSAGE_FILTER_LABEL } from '@entities/admin-console/admin-console.constant'
import { useMessageStore } from '@features/admin-console/message-store-context.client'

type MessageDetailPositionProps = {
    messageId: string
}

export const MessageDetailPosition: FC<MessageDetailPositionProps> = ({ messageId }) => {
    const { filter, messages, visibleMessages } = useMessageStore()
    const messageIndex = visibleMessages.findIndex(({ id }) => id === messageId)
    const filterLabel = ADMIN_MESSAGE_FILTER_LABEL[filter]

    if (!messages.some(({ id }) => id === messageId)) {
        return '삭제됨'
    }

    if (messageIndex === -1) {
        return `${filterLabel} 목록에 없음`
    }

    return (
        <>
            {filterLabel}{' '}
            <span className='font-mono'>
                {messageIndex + 1} / {visibleMessages.length}
            </span>
        </>
    )
}
