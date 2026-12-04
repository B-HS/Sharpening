import Link from 'next/link'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import type { FC } from 'react'
import { COMPONENT_DOCS } from '@entities/component-doc/component-doc.generated'
import type { ComponentDoc } from '@entities/component-doc/component-doc.type'
import { cn } from '@shared/lib/cn'

const PAGER_CELL_CLASS = 'flex min-w-0 flex-col gap-1.5 bg-card p-4'

type ComponentDocPagerProps = {
    doc: ComponentDoc
}

export const ComponentDocPager: FC<ComponentDocPagerProps> = ({ doc }) => {
    const currentIndex = COMPONENT_DOCS.findIndex((candidate) => candidate.slug === doc.slug)
    const cells = [
        {
            id: 'previous',
            label: '이전',
            target: currentIndex > 0 ? COMPONENT_DOCS.at(currentIndex - 1) : undefined,
            Icon: ArrowLeft,
            alignClass: 'items-start text-left',
            rowClass: 'flex-row',
            edgeLabel: '첫 컴포넌트입니다',
        },
        {
            id: 'next',
            label: '다음',
            target: COMPONENT_DOCS.at(currentIndex + 1),
            Icon: ArrowRight,
            alignClass: 'items-end text-right',
            rowClass: 'flex-row-reverse',
            edgeLabel: '마지막 컴포넌트입니다',
        },
    ] as const

    return (
        <nav
            aria-label='이전 · 다음 컴포넌트'
            data-slot='component-doc-pager'
            className='grid shrink-0 grid-cols-2 gap-px border-t border-border bg-border'>
            {cells.map(({ id, label, target, Icon, alignClass, rowClass, edgeLabel }) =>
                target ? (
                    <Link
                        key={id}
                        href={`/components/${target.slug}`}
                        className={cn(
                            PAGER_CELL_CLASS,
                            alignClass,
                            'transition-colors outline-none hover:bg-muted/60 focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset',
                        )}>
                        <span className={cn('inline-flex items-center gap-1.5 text-2xs leading-none font-medium text-muted-foreground', rowClass)}>
                            <Icon aria-hidden='true' className='block size-3 shrink-0' />
                            {label}
                        </span>
                        <span className='max-w-full truncate text-sm leading-snug font-semibold text-foreground'>{target.name}</span>
                        <span className='max-w-full truncate text-2xs leading-snug text-muted-foreground'>{target.category.title}</span>
                    </Link>
                ) : (
                    <p key={id} className={cn(PAGER_CELL_CLASS, alignClass, 'justify-center text-2xs text-muted-foreground')}>
                        {edgeLabel}
                    </p>
                ),
            )}
        </nav>
    )
}
