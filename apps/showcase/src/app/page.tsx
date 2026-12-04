import Link from 'next/link'
import { COMPONENT_COVERAGE, SHOWCASE_LIST } from '@entities/showcase/showcase.constant'
import { Badge } from '@shared/ui/badge'
import { Button } from '@shared/ui/button'
import { Typography } from '@shared/ui/typography'

const SYSTEM_SPECS = [
    { label: 'STRUCTURE / CONTROL', value: '0px / 2px' },
    { label: 'LINE & FOCUS', value: '1px Unified' },
    { label: 'FONT WEIGHT', value: '400 · 500 · 600' },
    { label: 'VIEWPORT RANGE', value: '380px – 3840px' },
    { label: 'RENDER BOUNDARY', value: 'RSC + Leaf CSR' },
    { label: 'ACTIVE PRIMITIVES', value: `${COMPONENT_COVERAGE.length} / ${COMPONENT_COVERAGE.length}` },
] as const

const HomePage = () => (
    <div className='flex flex-1 flex-col'>
        <section className='grid gap-px border-b border-border bg-border xl:grid-cols-12'>
            <div className='flex flex-col justify-between bg-card p-4 sm:p-6 xl:col-span-7'>
                <div>
                    <Typography variant='eyebrow'>SHARPNING DESIGN SYSTEM · 0PX STRUCTURE / 2PX CONTROL / 1PX HAIRLINE</Typography>
                    <Typography variant='display' className='mt-2'>
                        실전 SaaS · PaaS · 에디토리얼 6종 시안 & {COMPONENT_COVERAGE.length}종 컴포넌트 허브
                    </Typography>
                    <p className='mt-2 max-w-3xl text-xs leading-relaxed text-muted-foreground'>
                        R-BMS의 OKLCH 3단 깊이, image-crop-scanner의 웜 페이퍼·시그널 정밀 감각, bblog·scrollbar-toc의 에디토리얼·2D 물리 스크롤을
                        단일 토큰과 1px 헤어라인 격자 위에 결합했습니다. 380px 모바일부터 QHD(2560px)·UHD(3840px)까지 빈 사분면 없이 확장됩니다.
                    </p>
                </div>
                <div className='mt-4 flex flex-wrap items-center justify-between gap-2'>
                    <div className='flex flex-wrap items-center gap-2'>
                        <Badge variant='signal'>{COMPONENT_COVERAGE.length} Components</Badge>
                        <Badge variant='secondary'>{SHOWCASE_LIST.length} Prototypes</Badge>
                        <Badge variant='outline'>Next.js RSC + Pure CSS + Expo</Badge>
                    </div>
                    <Button asChild size='sm' variant='signal'>
                        <Link href='/developer-portal#coverage'>{COMPONENT_COVERAGE.length}종 커버리지 인덱스</Link>
                    </Button>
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

        <section className='grid flex-1 grid-cols-1 gap-px bg-border md:grid-cols-2 xl:grid-cols-3 4xl:grid-cols-6'>
            {SHOWCASE_LIST.map((showcase) => (
                <article key={showcase.id} className='flex flex-col justify-between bg-card p-0'>
                    <div className='flex flex-col gap-2 p-4'>
                        <div className='flex items-center justify-between gap-2'>
                            <span className='font-mono text-2xs leading-none text-muted-foreground tabular-nums'>{showcase.index}</span>
                            <Badge variant='outline'>{showcase.layoutType}</Badge>
                        </div>
                        <h2 className='text-sm font-semibold text-foreground'>{showcase.title}</h2>
                        <p className='text-xs leading-relaxed text-muted-foreground'>{showcase.summary}</p>
                        <p className='font-mono text-3xs text-muted-foreground'>{showcase.sourceOrigin}</p>
                    </div>
                    <div className='flex h-9 items-stretch justify-between border-t border-border bg-muted/20 pr-0 pl-4'>
                        <span className='flex items-center font-mono text-2xs leading-none text-muted-foreground'>{showcase.dnaFocus}</span>
                        <Button asChild size='bar' variant='outline' className='border-l border-border'>
                            <Link href={showcase.route}>시안 열기</Link>
                        </Button>
                    </div>
                </article>
            ))}
        </section>
    </div>
)

export default HomePage
