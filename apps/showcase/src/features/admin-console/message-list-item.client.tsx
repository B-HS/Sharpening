'use client'

import Link from 'next/link'
import { useEffect, useRef, type FC } from 'react'
import { Paperclip } from 'lucide-react'
import { ADMIN_ROW_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { ADMIN_ROUTE } from '@entities/admin-console/admin-console.constant'
import type { AdminMessageListItem } from '@entities/admin-console/admin-console.type'
import { cn } from '@shared/lib/cn'

const DIGIT_PATTERN = /\d/

type MessageListItemProps = {
    message: AdminMessageListItem
    isSelected: boolean
}

export const MessageListItem: FC<MessageListItemProps> = ({ message, isSelected }) => {
    const linkRef = useRef<HTMLAnchorElement>(null)

    useEffect(() => {
        if (isSelected) {
            linkRef.current?.scrollIntoView({ block: 'nearest' })
        }
    }, [isSelected])

    return (
        <li className={cn(ADMIN_ROW_CLASS.double, 'last:border-b')}>
            <Link
                ref={linkRef}
                href={`${ADMIN_ROUTE.messages}/${message.id}`}
                aria-current={isSelected ? 'page' : undefined}
                className={cn(
                    'flex min-w-0 flex-1 flex-col justify-center gap-1 px-3 transition-colors outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring',
                    isSelected ? 'bg-foreground/8' : 'hover:bg-muted/60',
                )}>
                <span className='flex items-center gap-2'>
                    <span className={cn('min-w-0 flex-1 truncate leading-4 text-foreground', message.isUnread && 'font-semibold')}>
                        {message.senderName}
                    </span>
                    <time
                        dateTime={message.receivedAt.replace(' ', 'T')}
                        className={cn(
                            'shrink-0 text-2xs leading-4 text-muted-foreground tabular-nums',
                            DIGIT_PATTERN.test(message.receivedLabel) && 'font-mono',
                        )}>
                        {message.receivedLabel}
                    </time>
                </span>
                <span className='flex items-center gap-2'>
                    <span
                        className={cn(
                            'min-w-0 flex-1 truncate leading-4',
                            message.isUnread ? 'font-semibold text-foreground' : 'text-muted-foreground',
                        )}>
                        {message.subject}
                    </span>
                    {message.attachmentCount > 0 && (
                        <span className='shrink-0 text-muted-foreground'>
                            <Paperclip aria-hidden='true' className='block size-3' />
                            <span className='sr-only'>첨부 {message.attachmentCount}개</span>
                        </span>
                    )}
                    {message.isUnread && (
                        <span className='shrink-0'>
                            <span aria-hidden='true' className='block size-1.5 bg-foreground' />
                            <span className='sr-only'>안 읽음</span>
                        </span>
                    )}
                </span>
            </Link>
        </li>
    )
}
