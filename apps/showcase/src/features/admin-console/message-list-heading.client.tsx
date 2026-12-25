'use client'

import { useSelectedLayoutSegment } from 'next/navigation'
import type { FC } from 'react'
import { ADMIN_PANE_COUNT_CLASS, ADMIN_PANE_TITLE_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { useMessageStore } from '@features/admin-console/message-store-context.client'

export const MessageListHeading: FC = () => {
    const selectedMessageId = useSelectedLayoutSegment()
    const { unreadCount } = useMessageStore()
    const Heading = selectedMessageId === null ? 'h1' : 'h2'

    return (
        <>
            <Heading className={ADMIN_PANE_TITLE_CLASS}>메시지</Heading>
            <span className={ADMIN_PANE_COUNT_CLASS}>
                <span className='font-sans'>안 읽음</span> {unreadCount}
            </span>
        </>
    )
}
