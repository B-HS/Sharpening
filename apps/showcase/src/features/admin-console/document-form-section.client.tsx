'use client'

import { useId, type FC, type ReactNode } from 'react'
import { cn } from '@shared/lib/cn'

type DocumentFormSectionProps = {
    title: string
    note?: string
    className?: string
    children: ReactNode
}

export const DocumentFormSection: FC<DocumentFormSectionProps> = ({ title, note, className, children }) => {
    const headingId = useId()

    return (
        <section aria-labelledby={headingId} className={cn('flex flex-col lg:flex-row', className)}>
            <div className='flex h-9 shrink-0 items-center justify-between gap-2 border-b border-border px-3 lg:h-auto lg:w-36 lg:flex-col lg:items-start lg:justify-start lg:gap-1.5 lg:border-e lg:border-b-0 lg:bg-background lg:pt-4'>
                <h2 id={headingId} className='text-xs leading-none font-semibold text-foreground'>
                    {title}
                </h2>
                {note && <span className='text-2xs text-muted-foreground tabular-nums'>{note}</span>}
            </div>
            <div className='@container flex min-w-0 flex-1 flex-col p-3 lg:p-4'>{children}</div>
        </section>
    )
}
