import type { FC } from 'react'
import type { ComponentDoc } from '@entities/component-doc/component-doc.type'
import { COMPONENT_CATALOG } from '@entities/component-doc/component-doc.constant'
import { Badge } from '@shared/ui/badge'
import { Typography } from '@shared/ui/typography'
import { ComponentDocRichText } from '@widgets/component-doc/component-doc-rich-text'
import { COMPONENT_DOC_SECTIONS } from '@widgets/component-doc/component-doc-sections'

type ComponentDocHeadProps = {
    doc: ComponentDoc
}

export const ComponentDocHead: FC<ComponentDocHeadProps> = ({ doc }) => {
    const categoryIndex = COMPONENT_CATALOG.find((category) => category.id === doc.category.id)?.index
    const firstRelease = doc.history.findLast((change) => change.match === 'release')
    const componentExportCount = doc.exports.filter((entry) => entry.kind === 'component').length
    const sourceSegments = doc.sourcePath.split('/')
    const [registryScope, registryItem] = doc.registryItemName.split('/')
    const facts = [
        {
            label: 'RENDER BOUNDARY',
            value: doc.isClientComponent ? 'Client Component' : 'Server Component',
            detail: doc.isClientComponent ? "'use client' 모듈" : 'Server Component에서 바로 렌더링',
        },
        { label: 'SINCE', value: firstRelease ? `v${firstRelease.version}` : 'Unreleased', detail: firstRelease?.date ?? '릴리스 전' },
        {
            label: 'EXPORTS',
            value: String(doc.exports.length),
            detail: `컴포넌트 ${componentExportCount} · 그 밖 ${doc.exports.length - componentExportCount}`,
        },
        { label: 'DOCS', value: doc.isDocumented ? '작성 완료' : '준비 중', detail: doc.demo ? '실제 동작 데모 포함' : '데모 준비 중' },
        {
            label: 'REGISTRY ITEM',
            value: (
                <>
                    {registryScope}/<wbr />
                    {registryItem}
                </>
            ),
            detail: 'shadcn CLI 레지스트리',
        },
        { label: 'SOURCE', value: sourceSegments.at(-1) ?? doc.sourcePath, detail: sourceSegments.slice(0, -1).join('/') },
    ]
    const sectionLinks = [
        COMPONENT_DOC_SECTIONS.preview,
        COMPONENT_DOC_SECTIONS.installation,
        COMPONENT_DOC_SECTIONS.description,
        ...(doc.content ? [COMPONENT_DOC_SECTIONS.usage, COMPONENT_DOC_SECTIONS.accessibility] : []),
        COMPONENT_DOC_SECTIONS.props,
        ...(doc.variants.length > 0 ? [COMPONENT_DOC_SECTIONS.variants] : []),
        COMPONENT_DOC_SECTIONS.slots,
        COMPONENT_DOC_SECTIONS.examples,
        COMPONENT_DOC_SECTIONS.history,
    ]

    return (
        <header data-slot='component-doc-head' className='grid shrink-0 gap-px border-b border-border bg-border xl:grid-cols-12'>
            <div className='flex min-w-0 flex-col justify-between gap-4 bg-card p-4 sm:p-6 xl:col-span-7'>
                <div className='flex flex-col gap-2'>
                    <Typography variant='eyebrow'>
                        <span className='font-mono tabular-nums'>{categoryIndex}</span> · {doc.category.title}
                    </Typography>
                    <div className='flex flex-wrap items-center gap-x-3 gap-y-1.5'>
                        <Typography variant='h1'>{doc.name}</Typography>
                        {!doc.isDocumented && <Badge variant='warning'>문서 준비 중</Badge>}
                    </div>
                    <p className='max-w-3xl text-sm leading-6 text-muted-foreground'>
                        {doc.content ? (
                            <ComponentDocRichText text={doc.content.summary} />
                        ) : (
                            '설명과 사용 지침은 작성 중입니다. 아래의 props, 의존성, 버전 히스토리는 컴포넌트 소스와 변경 이력에서 추출한 현재 값입니다.'
                        )}
                    </p>
                </div>
                <nav aria-label='문서 섹션' data-slot='component-doc-anchors' className='flex flex-wrap items-center gap-x-3 gap-y-1.5'>
                    <span className='sp-micro-label'>이 문서</span>
                    {sectionLinks.map((section) => (
                        <a
                            key={section.id}
                            href={`#${section.id}`}
                            className='text-2xs leading-none font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline'>
                            {section.title}
                        </a>
                    ))}
                </nav>
            </div>

            <dl className='grid grid-cols-2 gap-px bg-border sm:grid-cols-3 xl:col-span-5'>
                {facts.map((fact) => (
                    <div key={fact.label} className='flex min-w-0 flex-col justify-between gap-2 bg-card p-3.5 sm:p-4'>
                        <dt className='sp-eyebrow'>{fact.label}</dt>
                        <dd className='flex min-w-0 flex-col gap-1'>
                            <span className='font-mono text-xs font-semibold wrap-anywhere text-foreground tabular-nums'>{fact.value}</span>
                            <span className='text-2xs wrap-anywhere text-muted-foreground tabular-nums'>{fact.detail}</span>
                        </dd>
                    </div>
                ))}
            </dl>
        </header>
    )
}
