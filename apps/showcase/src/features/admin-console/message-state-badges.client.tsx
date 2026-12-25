'use client'

import type { FC } from 'react'
import { useMessageStore } from '@features/admin-console/message-store-context.client'
import { Badge } from '@shared/ui/badge'

type MessageStateBadgesProps = {
    messageId: string
}

export const MessageStateBadges: FC<MessageStateBadgesProps> = ({ messageId }) => {
    const { messages } = useMessageStore()
    const message = messages.find(({ id }) => id === messageId)

    return (
        <span role='status' className='ms-auto flex shrink-0 items-center gap-1'>
            {message?.isUnread && <Badge variant='default'>안 읽음</Badge>}
            {message?.isArchived && <Badge variant='outline'>보관됨</Badge>}
        </span>
    )
}
