import Link from 'next/link'
import type { FC, ReactNode } from 'react'
import { COMPONENT_DOCS } from '@entities/component-doc/component-doc.generated'
import { COMPONENT_CATALOG } from '@entities/component-doc/component-doc.constant'
import { SHOWCASE_LIST } from '@entities/showcase/showcase.constant'
import { Badge } from '@shared/ui/badge'
import { Button } from '@shared/ui/button'
import { GoToTopRail } from '@shared/ui/go-to-top'
import { Typography } from '@shared/ui/typography'
import { ComponentDocCategorySection } from '@widgets/component-doc/component-doc-category-section'

const SYSTEM_SPECS = [
    { label: 'STRUCTURE / CONTROL', value: '0px / 2px' },
    { label: 'LINE & FOCUS', value: '1px Unified' },
    { label: 'FONT WEIGHT', value: '400 · 500 · 600' },
    { label: 'VIEWPORT RANGE', value: '380px – 3840px' },
    { label: 'RENDER BOUNDARY', value: 'RSC + Leaf CSR' },
    { label: 'COMPONENTS / EXAMPLES', value: `${COMPONENT_DOCS.length} / ${SHOWCASE_LIST.length}` },
] as const

const ENTRY_CELL_CLASS =
    'flex min-w-0 flex-1 flex-col justify-between gap-3 bg-card p-4 outline-none transition-colors hover:bg-muted/60 focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring'

type SectionBarProps = {
    id: string
    title: string
    count: number
    href: string
    actionLabel: string
}

const SectionBar: FC<SectionBarProps> = ({ id, title, count, href, actionLabel }) => (
    <div className='flex h-9 shrink-0 items-stretch justify-between border-b border-border bg-card'>
        <h2 id={id} className='flex min-w-0 items-center gap-2 truncate ps-4 text-xs leading-none font-semibold text-foreground'>
            {title}
            <span className='font-mono text-2xs font-normal text-muted-foreground tabular-nums'>{count}</span>
        </h2>
        <Button asChild size='bar-sm' variant='ghost' className='border-s border-border'>
            <Link href={href}>{actionLabel}</Link>
        </Button>
    </div>
)

const EntryCellHead: FC<{ index: string; aside: ReactNode }> = ({ index, aside }) => (
    <div className='flex items-center justify-between gap-2'>
        <span className='font-mono text-2xs leading-none text-muted-foreground tabular-nums'>{index}</span>
        {aside}
    </div>
)

const HomePage = () => (
    <div className='flex flex-1 flex-col'>
        <section className='grid gap-px border-b border-border bg-border xl:grid-cols-12'>
            <div className='flex flex-col justify-between bg-card p-4 sm:p-6 xl:col-span-7'>
                <div>
                    <Typography variant='eyebrow'>SHARPENING DESIGN SYSTEM · 0PX STRUCTURE / 2PX CONTROL / 1PX HAIRLINE</Typography>
                    <Typography variant='display' className='mt-2'>
                        초저반경 · 무그림자 · 고밀도 헤어라인 디자인 시스템
                    </Typography>
                    <p className='mt-2 max-w-3xl text-xs leading-relaxed text-muted-foreground'>
                        R-BMS의 OKLCH 3단 깊이, image-crop-scanner의 웜 페이퍼·시그널 정밀 감각, bblog·scrollbar-toc의 에디토리얼·2D 물리 스크롤을
                        단일 토큰과 1px 헤어라인 격자 위에 결합했습니다. 컴포넌트 문서에서 각 컴포넌트의 실제 동작과 사용법, props를 확인하고 페이지
                        예시에서 실전 화면 조합을 살펴보세요.
                    </p>
                </div>
                <div className='mt-4 flex flex-wrap items-center justify-between gap-2'>
                    <div className='flex flex-wrap items-center gap-2'>
                        <Badge variant='signal'>
                            <span className='tabular-nums'>{COMPONENT_DOCS.length}</span> Components
                        </Badge>
                        <Badge variant='secondary'>
                            <span className='tabular-nums'>{SHOWCASE_LIST.length}</span> Examples
                        </Badge>
                        <Badge variant='outline'>Next.js RSC + Pure CSS + Expo</Badge>
                    </div>
                    <div className='flex flex-wrap items-center gap-2'>
                        <Button asChild size='sm' variant='outline'>
                            <Link href='/skills'>Skills 설치</Link>
                        </Button>
                        <Button asChild size='sm' variant='outline'>
                            <Link href='/examples'>페이지 예시</Link>
                        </Button>
                        <Button asChild size='sm' variant='signal'>
                            <Link href='/components'>컴포넌트 둘러보기</Link>
                        </Button>
                    </div>
                </div>
            </div>

            <dl className='grid grid-cols-2 gap-px bg-border sm:grid-cols-3 xl:col-span-5'>
                {SYSTEM_SPECS.map((spec) => (
                    <div key={spec.label} className='flex flex-col justify-between bg-card p-3.5 sm:p-4'>
                        <dt className='sp-eyebrow'>{spec.label}</dt>
                        <dd className='mt-2 font-mono text-xs font-semibold text-foreground tabular-nums'>{spec.value}</dd>
                    </div>
                ))}
            </dl>
        </section>

        <section aria-labelledby='home-components' className='flex flex-col border-b border-border'>
            <SectionBar id='home-components' title='컴포넌트' count={COMPONENT_DOCS.length} href='/components' actionLabel='전체 컴포넌트' />
            <ul className='grid grid-cols-1 gap-px bg-border sm:grid-cols-2 xl:grid-cols-3 3xl:hidden'>
                {COMPONENT_CATALOG.map((category) => (
                    <li key={category.id} className='flex'>
                        <Link href={`/components#${category.id}`} className={ENTRY_CELL_CLASS}>
                            <div className='flex flex-col gap-2'>
                                <EntryCellHead
                                    index={category.index}
                                    aside={
                                        <Badge variant='outline'>
                                            <span className='tabular-nums'>{category.docs.length}</span>종
                                        </Badge>
                                    }
                                />
                                <h3 className='text-sm font-semibold text-foreground'>{category.title}</h3>
                                <p className='text-xs leading-relaxed text-muted-foreground'>{category.docs.map((doc) => doc.name).join(' · ')}</p>
                            </div>
                            <span className='font-mono text-3xs text-muted-foreground'>{category.id}</span>
                        </Link>
                    </li>
                ))}
            </ul>
            <div className='hidden flex-col 3xl:flex'>
                {COMPONENT_CATALOG.map((category) => (
                    <ComponentDocCategorySection key={category.id} category={category} layout='landing' />
                ))}
            </div>
        </section>

        <section aria-labelledby='home-examples' className='flex flex-col'>
            <SectionBar id='home-examples' title='페이지 예시' count={SHOWCASE_LIST.length} href='/examples' actionLabel='전체 예시' />
            <ul className='grid grid-cols-1 gap-px bg-border sm:grid-cols-2 sm:max-xl:*:last:col-span-2 xl:grid-cols-12 xl:max-4xl:*:col-span-3 xl:max-4xl:*:nth-[-n+3]:col-span-4 4xl:grid-cols-7'>
                {SHOWCASE_LIST.map((showcase) => (
                    <li key={showcase.id} className='flex'>
                        <Link href={showcase.route} className={ENTRY_CELL_CLASS}>
                            <div className='flex flex-col gap-2'>
                                <EntryCellHead index={showcase.index} aside={<Badge variant='outline'>{showcase.layoutType}</Badge>} />
                                <h3 className='text-sm font-semibold text-foreground'>{showcase.title}</h3>
                                <p className='text-xs leading-relaxed text-muted-foreground'>{showcase.summary}</p>
                            </div>
                            <span className='font-mono text-3xs text-muted-foreground'>{showcase.dnaFocus}</span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
        <GoToTopRail />
    </div>
)

export default HomePage
