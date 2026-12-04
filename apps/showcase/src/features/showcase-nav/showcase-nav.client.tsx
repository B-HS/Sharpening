'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { FC } from 'react'
import type { ShowcaseMeta } from '@entities/showcase/showcase.type'
import { cn } from '@shared/lib/cn'

type ShowcaseNavProps = {
    items: readonly ShowcaseMeta[]
}

export const ShowcaseNav: FC<ShowcaseNavProps> = ({ items }) => {
    const pathname = usePathname()

    return (
        <nav aria-label='시안 전환' className='flex h-full items-stretch'>
            {items.map((item) => {
                const isActive = pathname === item.route

                return (
                    <Link
                        key={item.id}
                        href={item.route}
                        aria-current={isActive ? 'page' : undefined}
                        className={cn(
                            'inline-flex h-full shrink-0 items-center gap-1.5 rounded-none border-r border-border px-3 text-2xs leading-none font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring xl:w-bar-cell',
                            isActive ? 'bg-foreground text-background' : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                        )}>
                        <span className='font-mono leading-none tabular-nums opacity-75'>{item.index}</span>
                        <span className='truncate leading-none'>{item.title}</span>
                    </Link>
                )
            })}
        </nav>
    )
}
