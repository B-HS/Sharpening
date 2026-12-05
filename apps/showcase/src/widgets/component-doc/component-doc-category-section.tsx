import Link from 'next/link'
import type { FC } from 'react'
import type { ComponentDoc } from '@entities/component-doc/component-doc.type'
import type { COMPONENT_CATALOG } from '@entities/component-doc/component-doc.constant'
import { SHOWCASE_LIST } from '@entities/showcase/showcase.constant'
import { cn } from '@shared/lib/cn'
import { Badge } from '@shared/ui/badge'
import { ComponentDocRichText } from '@widgets/component-doc/component-doc-rich-text'

const CATEGORY_SECTION_LAYOUT = {
    catalog: {
        categoryHeading: 'h2',
        cardHeading: 'h3',
        hasAnchor: true,
        sectionClassName: 'grow',
        gridClassName: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 3xl:grid-cols-6 4xl:grid-cols-8 5xl:grid-cols-12',
    },
    landing: {
        categoryHeading: 'h3',
        cardHeading: 'h4',
        hasAnchor: false,
        sectionClassName: '',
        gridClassName: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 3xl:grid-cols-6',
    },
} as const

const USAGE_LABEL_SEPARATOR = ' · '
const GLOBAL_USAGE_LABEL = '전역 (모든 페이지)'
const NO_USAGE_LABEL = '없음'
const EXAMPLE_LABEL_BY_ID = new Map(SHOWCASE_LIST.map((showcase) => [showcase.id, showcase.navLabel]))

const readUsageLabel = (usage: ComponentDoc['usage']) => {
    if (usage.examples.length > 0)
        return usage.examples.map((example) => EXAMPLE_LABEL_BY_ID.get(example.id) ?? example.id).join(USAGE_LABEL_SEPARATOR)
    if (usage.isUsedGlobally) return GLOBAL_USAGE_LABEL

    return NO_USAGE_LABEL
}

type ComponentDocCategorySectionProps = {
    category: (typeof COMPONENT_CATALOG)[number]
    layout: keyof typeof CATEGORY_SECTION_LAYOUT
}

export const ComponentDocCategorySection: FC<ComponentDocCategorySectionProps> = ({ category, layout }) => {
    const { categoryHeading: CategoryHeading, cardHeading: CardHeading, hasAnchor, sectionClassName, gridClassName } = CATEGORY_SECTION_LAYOUT[layout]
    const headingId = `${category.id}-heading`

    return (
        <section
            id={hasAnchor ? category.id : undefined}
            aria-labelledby={headingId}
            data-slot='component-doc-category'
            className={cn('group/category flex flex-col', sectionClassName)}>
            <div className='flex h-9 shrink-0 items-center justify-between gap-3 border-b border-border bg-muted/35 px-4'>
                <CategoryHeading id={headingId} className='flex min-w-0 items-center gap-2 text-xs leading-none font-semibold text-foreground'>
                    <span className='font-mono text-2xs font-normal text-muted-foreground tabular-nums'>{category.index}</span>
                    <span className='truncate leading-normal'>{category.title}</span>
                </CategoryHeading>
                <span className='font-mono text-2xs text-muted-foreground tabular-nums'>{category.docs.length}</span>
            </div>
            <div className='flex flex-1 flex-col overflow-hidden border-b border-border bg-card group-last/category:border-b-0'>
                <ul className={cn('-me-px -mb-px grid flex-1', gridClassName)}>
                    {category.docs.map((doc) => (
                        <li key={doc.slug} className='flex min-w-0 border-e border-b border-border'>
                            <Link
                                href={`/components/${doc.slug}`}
                                data-slot='component-doc-card'
                                className='flex min-w-0 flex-1 flex-col justify-between gap-3 p-3.5 transition-colors outline-none hover:bg-muted/60 focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset'>
                                <div className='flex flex-col gap-1.5'>
                                    <div className='flex items-center justify-between gap-2'>
                                        <CardHeading className='truncate text-xs leading-normal font-semibold text-foreground'>
                                            {doc.name}
                                        </CardHeading>
                                        <Badge variant='outline'>{doc.isClientComponent ? 'Client' : 'Server'}</Badge>
                                    </div>
                                    <p className='text-2xs leading-relaxed text-muted-foreground'>
                                        {doc.content ? <ComponentDocRichText text={doc.content.summary} /> : '문서 준비 중'}
                                    </p>
                                    <p className='text-2xs leading-relaxed text-foreground'>
                                        <span className='text-muted-foreground'>쓰인 예시 </span>
                                        {readUsageLabel(doc.usage)}
                                    </p>
                                </div>
                                <span className='font-mono text-3xs leading-none text-muted-foreground'>{doc.slug}</span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
