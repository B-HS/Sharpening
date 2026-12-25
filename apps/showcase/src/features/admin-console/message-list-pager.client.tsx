'use client'

import type { FC } from 'react'
import { flushSync } from 'react-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { MessageIconCell } from '@features/admin-console/message-icon-cell.client'
import { useMessageStore } from '@features/admin-console/message-store-context.client'

export const MessageListPager: FC = () => {
    const { page, pageCount, viewState, setPage } = useMessageStore()
    const isReady = viewState === 'ready'
    const cells = [
        { label: '이전 쪽', targetPage: page - 1, isDisabled: !isReady || page <= 1, Icon: ChevronLeft },
        { label: '다음 쪽', targetPage: page + 1, isDisabled: !isReady || page >= pageCount, Icon: ChevronRight },
    ]

    const handlePageChange = (nextPage: number) => {
        flushSync(() => setPage(nextPage))
        document.querySelector('[data-slot=message-list]')?.scrollIntoView({ block: 'start' })
    }

    return cells.map(({ label, targetPage, isDisabled, Icon }) => (
        <MessageIconCell key={label} label={label} aria-disabled={isDisabled} onClick={isDisabled ? undefined : () => handlePageChange(targetPage)}>
            <Icon className='size-4' />
        </MessageIconCell>
    ))
}
