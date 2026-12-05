import type { FC } from 'react'
import { COMPONENT_DOCS } from '@entities/component-doc/component-doc.generated'
import { COMPONENT_CATALOG } from '@entities/component-doc/component-doc.constant'
import { Typography } from '@shared/ui/typography'
import { ComponentDocCategorySection } from '@widgets/component-doc/component-doc-category-section'

const CLIENT_COMPONENT_COUNT = COMPONENT_DOCS.filter((doc) => doc.isClientComponent).length
const DOCUMENTED_COUNT = COMPONENT_DOCS.filter((doc) => doc.isDocumented).length
const DEMO_COUNT = COMPONENT_DOCS.filter((doc) => doc.demo !== null).length

const OVERVIEW_STATS = [
    { label: 'COMPONENTS', value: COMPONENT_DOCS.length, detail: '레지스트리 등록 수' },
    { label: 'CATEGORIES', value: COMPONENT_CATALOG.length, detail: '명세 문서 기준' },
    { label: 'SERVER', value: COMPONENT_DOCS.length - CLIENT_COMPONENT_COUNT, detail: 'Server Component에서 바로 렌더링' },
    { label: 'CLIENT', value: CLIENT_COMPONENT_COUNT, detail: "'use client' 모듈" },
    { label: 'DOCUMENTED', value: DOCUMENTED_COUNT, detail: `전체 ${COMPONENT_DOCS.length}종 중 작성 완료` },
    { label: 'LIVE DEMOS', value: DEMO_COUNT, detail: '실제 동작 미리보기 수' },
] as const

export const ComponentDocOverview: FC = () => (
    <div data-slot='component-doc-overview' className='flex min-w-0 flex-1 flex-col'>
        <header className='grid shrink-0 gap-px border-b border-border bg-border xl:grid-cols-12'>
            <div className='flex min-w-0 flex-col justify-between gap-4 bg-card p-4 sm:p-6 xl:col-span-7'>
                <div className='flex flex-col gap-2'>
                    <Typography variant='eyebrow'>COMPONENT DOCUMENTATION · LIVE PREVIEW / USAGE / PROPS / HISTORY</Typography>
                    <Typography variant='h1'>컴포넌트</Typography>
                    <p className='max-w-3xl text-sm leading-6 text-muted-foreground'>
                        Sharpening의 모든 컴포넌트를 카테고리별로 모았습니다. 각 문서에서 실제 동작 미리보기와 사용법 코드, 설치와 import, props와
                        변형 옵션, data-slot과 순수 CSS 대응, 버전 히스토리를 확인할 수 있습니다.
                    </p>
                </div>
                <nav aria-label='카테고리 바로가기' className='flex flex-wrap items-center gap-x-3 gap-y-1.5'>
                    <span className='sp-micro-label'>카테고리</span>
                    {COMPONENT_CATALOG.map((category) => (
                        <a
                            key={category.id}
                            href={`#${category.id}`}
                            className='text-2xs leading-none font-medium text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline'>
                            {category.title}
                        </a>
                    ))}
                </nav>
            </div>
            <dl className='grid grid-cols-2 gap-px bg-border sm:grid-cols-3 xl:col-span-5'>
                {OVERVIEW_STATS.map((stat) => (
                    <div key={stat.label} className='flex min-w-0 flex-col justify-between gap-2 bg-card p-3.5 sm:p-4'>
                        <dt className='sp-eyebrow'>{stat.label}</dt>
                        <dd className='flex min-w-0 flex-col gap-1'>
                            <span
                                className={
                                    stat.value === 0
                                        ? 'font-mono text-xs font-semibold text-muted-foreground tabular-nums'
                                        : 'font-mono text-xs font-semibold text-foreground tabular-nums'
                                }>
                                {stat.value}
                            </span>
                            <span className='text-2xs text-muted-foreground tabular-nums'>{stat.detail}</span>
                        </dd>
                    </div>
                ))}
            </dl>
        </header>

        {COMPONENT_CATALOG.map((category) => (
            <ComponentDocCategorySection key={category.id} category={category} layout='catalog' />
        ))}
    </div>
)
