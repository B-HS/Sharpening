'use client'

import type { FC, ReactNode } from 'react'
import { ADMIN_MESSAGE_FILTERS } from '@entities/admin-console/admin-console.constant'
import { useMessageStore } from '@features/admin-console/message-store-context.client'
import { cn } from '@shared/lib/cn'
import { Tabs } from '@shared/ui/tabs'

type MessageListFrameProps = {
    children: ReactNode
}

export const MessageListFrame: FC<MessageListFrameProps> = ({ children }) => {
    const { filter, selectedMessageId, setFilter } = useMessageStore()

    const handleFilterChange = (next: string) => {
        const nextFilter = ADMIN_MESSAGE_FILTERS.find((candidate) => candidate === next)

        if (nextFilter) {
            setFilter(nextFilter)
        }
    }

    return (
        <Tabs
            value={filter}
            onValueChange={handleFilterChange}
            data-slot='message-list-frame'
            className={cn(
                'min-w-0 flex-1 md:min-h-0 lg:w-context-panel lg:flex-none lg:border-e lg:border-border 4xl:w-120',
                selectedMessageId !== null && 'max-lg:hidden',
            )}>
            {children}
        </Tabs>
    )
}
