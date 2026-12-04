import type { FC, ReactNode } from 'react'
import { cn } from '../lib/cn'

export type LogInfoItem = {
    id: string
    icon?: ReactNode
    label?: string
    value: string
    href?: string
    isMono?: boolean
}

export type LogInfoListProps = {
    items: readonly LogInfoItem[]
    className?: string
}

const isExternalHref = (href: string) => href.startsWith('http://') || href.startsWith('https://')

export const LogInfoList: FC<LogInfoListProps> = ({ items, className }) => (
    <ul data-slot='log-info-list' className={cn('flex flex-col border border-border bg-card p-0', className)}>
        {items.map((item) => {
            const isExternal = item.href ? isExternalHref(item.href) : false

            return (
                <li
                    key={item.id}
                    className='flex items-center justify-between gap-3 border-b border-border px-3 py-2 text-xs leading-none last:border-b-0'>
                    <span className='inline-flex min-w-0 items-center gap-2 text-muted-foreground [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0'>
                        {item.icon}
                        {item.label && <span className='truncate leading-none'>{item.label}</span>}
                    </span>

                    {item.href ? (
                        <a
                            href={item.href}
                            target={isExternal ? '_blank' : undefined}
                            rel={isExternal ? 'noopener noreferrer' : undefined}
                            className={cn(
                                'truncate text-right text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground tabular-nums',
                                item.isMono && 'font-mono text-2xs',
                            )}>
                            {item.value}
                        </a>
                    ) : (
                        <span className={cn('truncate text-right text-foreground tabular-nums', item.isMono && 'font-mono text-2xs')}>
                            {item.value}
                        </span>
                    )}
                </li>
            )
        })}
    </ul>
)
