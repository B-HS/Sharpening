'use client'

import Link from 'next/link'
import type { FC, ReactNode } from 'react'
import { ADMIN_ROUTE } from '@entities/admin-console/admin-console.constant'
import { useMessageStore } from '@features/admin-console/message-store-context.client'
import { Button } from '@shared/ui/button'

type MessageNeighborCellProps = {
    neighborId: string | undefined
    rel: 'prev' | 'next'
    label: string
    children: ReactNode
}

export const MessageNeighborCell: FC<MessageNeighborCellProps> = ({ neighborId, rel, label, children }) => {
    const { neighborMoveRef } = useMessageStore()

    if (!neighborId) {
        return (
            <Button
                type='button'
                variant='ghost'
                size='bar'
                disabled
                aria-label={label}
                className='border-s border-border disabled:opacity-100 disabled:*:opacity-40'>
                {children}
            </Button>
        )
    }

    const handleNavigate = () => {
        neighborMoveRef.current = { messageId: neighborId, rel }
    }

    return (
        <Button asChild variant='ghost' size='bar' className='border-s border-border'>
            <Link href={`${ADMIN_ROUTE.messages}/${neighborId}`} rel={rel} aria-label={label} onNavigate={handleNavigate}>
                {children}
            </Link>
        </Button>
    )
}
