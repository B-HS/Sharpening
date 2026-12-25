'use client'

import type { FC } from 'react'
import { flushSync } from 'react-dom'
import { Inbox } from 'lucide-react'
import { ADMIN_ROW_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { AdminLoadError } from '@features/admin-console/admin-load-error.client'
import { MessageListItem } from '@features/admin-console/message-list-item.client'
import { MESSAGE_PAGE_SIZE } from '@features/admin-console/message-page-size.constant'
import { useMessageStore } from '@features/admin-console/message-store-context.client'
import { cn } from '@shared/lib/cn'
import { Button } from '@shared/ui/button'
import { Empty } from '@shared/ui/empty'
import { Skeleton } from '@shared/ui/skeleton'

const ACTIVE_PANEL_SELECTOR = '[data-slot=message-list-frame] [role=tabpanel][data-state=active]'

const EMPTY_TITLE_BY_FILTER = {
    all: '받은 메시지가 없습니다',
    unread: '안 읽은 메시지가 없습니다',
    archived: '보관한 메시지가 없습니다',
} as const

export const MessageList: FC = () => {
    const { filter, pageMessages, selectedMessageId, viewState, setFilter, setViewState } = useMessageStore()

    const showList = (update: () => void) => {
        flushSync(update)
        document.querySelector<HTMLElement>(ACTIVE_PANEL_SELECTOR)?.focus({ preventScroll: true })
    }

    const handleReload = () => showList(() => setViewState('ready'))

    const handleShowAll = () => showList(() => setFilter('all'))

    if (viewState === 'loading') {
        return (
            <div role='status' aria-busy='true' aria-label='메시지 목록 불러오는 중' className='-mb-px'>
                {Array.from({ length: pageMessages.length || MESSAGE_PAGE_SIZE }, (_, index) => (
                    <div key={index} className={cn(ADMIN_ROW_CLASS.double, 'last:border-b')}>
                        <div className='flex min-w-0 flex-1 flex-col justify-center gap-2 px-3'>
                            <div className='flex justify-between'>
                                <Skeleton className='h-3 w-20' />
                                <Skeleton className='h-3 w-9' />
                            </div>
                            <Skeleton className='h-3 w-3/4' />
                        </div>
                    </div>
                ))}
            </div>
        )
    }

    if (viewState === 'error') {
        return <AdminLoadError title='메시지 목록을 불러오지 못했습니다' onRetry={handleReload} className='flex-1' />
    }

    if (viewState === 'empty' || pageMessages.length === 0) {
        const isListEmpty = viewState === 'empty'
        const hasAction = isListEmpty || filter !== 'all'

        return (
            <Empty
                icon={<Inbox className='size-6' />}
                title={EMPTY_TITLE_BY_FILTER[filter]}
                action={
                    hasAction && (
                        <Button type='button' variant='outline' size='sm' onClick={isListEmpty ? handleReload : handleShowAll}>
                            {isListEmpty ? '다시 불러오기' : '전체 보기'}
                        </Button>
                    )
                }
                className='flex-1'
            />
        )
    }

    return (
        <ul data-slot='message-list' className='-mb-px'>
            {pageMessages.map((message) => (
                <MessageListItem key={message.id} message={message} isSelected={message.id === selectedMessageId} />
            ))}
        </ul>
    )
}
