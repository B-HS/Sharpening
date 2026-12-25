'use client'

import type { FC } from 'react'
import { useMessageStore } from '@features/admin-console/message-store-context.client'

export const MessageListRange: FC = () => {
    const { pageMessages, pageOffset, viewState, visibleMessages } = useMessageStore()

    if (viewState === 'loading') {
        return '불러오는 중'
    }

    if (viewState === 'error') {
        return '불러오지 못함'
    }

    if (viewState === 'empty' || pageMessages.length === 0) {
        return '0건'
    }

    return (
        <span className='font-mono'>
            {pageOffset + 1}-{pageOffset + pageMessages.length} / {visibleMessages.length}
        </span>
    )
}
