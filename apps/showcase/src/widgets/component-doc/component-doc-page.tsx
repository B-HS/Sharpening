import type { FC } from 'react'
import type { ComponentDoc } from '@entities/component-doc/component-doc.type'
import { ScrollbarToc } from '@shared/ui/scrollbar-toc'
import { ComponentDocExamples } from '@widgets/component-doc/component-doc-examples'
import { ComponentDocGuide } from '@widgets/component-doc/component-doc-guide'
import { ComponentDocHead } from '@widgets/component-doc/component-doc-head'
import { ComponentDocHistory } from '@widgets/component-doc/component-doc-history'
import { ComponentDocInstall } from '@widgets/component-doc/component-doc-install'
import { ComponentDocPager } from '@widgets/component-doc/component-doc-pager'
import { ComponentDocPreview } from '@widgets/component-doc/component-doc-preview'
import { ComponentDocProps } from '@widgets/component-doc/component-doc-props'
import { ComponentDocReference } from '@widgets/component-doc/component-doc-reference'

const TOC_CONTAINER_SLOT = 'component-doc-sections'
const TOC_EXCLUDED_HEADING_LEVELS = [1, 3, 4, 5, 6]

type ComponentDocPageProps = {
    doc: ComponentDoc
}

export const ComponentDocPage: FC<ComponentDocPageProps> = ({ doc }) => (
    <div className='flex min-h-0 flex-1'>
        <article data-slot='component-doc' data-documented={doc.isDocumented} className='flex min-w-0 flex-1 flex-col'>
            <ComponentDocHead doc={doc} />
            <div data-slot='component-doc-body' className='grid flex-1 grid-cols-1 gap-px bg-border xl:grid-cols-12'>
                <ComponentDocPreview doc={doc} />
                <div data-slot={TOC_CONTAINER_SLOT} className='contents'>
                    <ComponentDocInstall doc={doc} />
                    <ComponentDocGuide doc={doc} />
                    <ComponentDocProps doc={doc} />
                    <ComponentDocReference doc={doc} />
                    <ComponentDocExamples doc={doc} />
                    <ComponentDocHistory doc={doc} />
                </div>
            </div>
            <ComponentDocPager doc={doc} />
        </article>
        <div aria-hidden='true' data-slot='scrollbar-toc-rail' className='hidden w-10 shrink-0 border-l border-border bg-sidebar lg:block' />
        <ScrollbarToc containerSelector={`[data-slot='${TOC_CONTAINER_SLOT}']`} exceptLevel={TOC_EXCLUDED_HEADING_LEVELS} contentKey={doc.slug} />
    </div>
)
