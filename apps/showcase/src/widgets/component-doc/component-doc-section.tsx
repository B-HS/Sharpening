import type { FC, ReactNode } from 'react'
import { cn } from '@shared/lib/cn'
import { COMPONENT_DOC_SECTIONS } from '@widgets/component-doc/component-doc-sections'

type ComponentDocSectionProps = {
    section: keyof typeof COMPONENT_DOC_SECTIONS
    aside?: ReactNode
    isHeadingBarHidden?: boolean
    className?: string
    children: ReactNode
}

export const ComponentDocSection: FC<ComponentDocSectionProps> = ({ section, aside, isHeadingBarHidden = false, className, children }) => {
    const { id, title } = COMPONENT_DOC_SECTIONS[section]
    const headingId = `${id}-heading`

    return (
        <section
            id={id}
            aria-labelledby={headingId}
            data-slot='component-doc-section'
            data-section={section}
            className={cn(
                'flex min-w-0 flex-col bg-card [&_[data-slot=table-container]_[data-slot=virtual-scroll-viewport]:focus-visible]:-outline-offset-1',
                className,
            )}>
            {isHeadingBarHidden ? (
                <h2 id={headingId} className='sr-only'>
                    {title}
                </h2>
            ) : (
                <div className='flex h-9 shrink-0 items-center justify-between gap-3 border-b border-border px-4'>
                    <h2 id={headingId} className='flex min-w-0 items-center self-stretch text-xs font-semibold text-foreground'>
                        <span className='truncate leading-normal'>{title}</span>
                    </h2>
                    {aside}
                </div>
            )}
            {children}
        </section>
    )
}
