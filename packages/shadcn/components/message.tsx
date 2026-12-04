import type { FC, ReactNode } from 'react'
import { cn } from '../lib/cn'
import { Bubble } from './bubble'

export type MessageProps = {
    author: string
    timestamp: string
    roleVariant?: 'user' | 'assistant' | 'system'
    children: ReactNode
    footer?: ReactNode
    className?: string
}

export const Message: FC<MessageProps> = ({ author, timestamp, roleVariant = 'assistant', children, footer, className }) => (
    <article data-slot='message' className={cn('flex flex-col gap-1', className)}>
        <header className='flex items-center justify-between gap-2 text-2xs text-muted-foreground'>
            <span className='font-medium text-foreground'>{author}</span>
            <time className='font-mono tabular-nums'>{timestamp}</time>
        </header>
        <Bubble roleVariant={roleVariant}>{children}</Bubble>
        {footer && <div className='flex items-center gap-1.5 pt-0.5'>{footer}</div>}
    </article>
)
