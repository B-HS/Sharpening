import Link from 'next/link'
import { SHOWCASE_LIST } from '@entities/showcase/showcase.constant'
import { Badge } from '@shared/ui/badge'
import { Button } from '@shared/ui/button'
import { GoToTopRail } from '@shared/ui/go-to-top'
import { Typography } from '@shared/ui/typography'
import { ExampleCoverageMatrix } from '@widgets/example-coverage/example-coverage-matrix'

const ExamplesPage = () => (
    <div className='flex flex-1 flex-col'>
        <section className='flex flex-col gap-2 border-b border-border bg-card p-4 sm:p-6'>
            <Typography variant='eyebrow'>PAGE EXAMPLES · SAAS / PAAS / AI / EDITORIAL</Typography>
            <Typography variant='h1'>페이지 예시</Typography>
            <p className='max-w-3xl text-xs leading-relaxed text-muted-foreground'>
                Sharpening 컴포넌트만으로 조립한 실전 화면입니다. 각 예시는 서버 컴포넌트 본문과 최소 클라이언트 리프로 나뉘며 380px부터 3840px까지 빈
                사분면 없이 확장됩니다. 상단 헤더의 페이지 예시 메뉴에서 언제든 다른 예시로 전환할 수 있습니다.
            </p>
            <div className='flex flex-wrap items-center gap-2'>
                <Badge variant='signal'>
                    <span className='tabular-nums'>{SHOWCASE_LIST.length}</span> Examples
                </Badge>
                <Badge variant='outline'>Next.js RSC + Leaf CSR</Badge>
            </div>
        </section>

        <section
            aria-label='페이지 예시 목록'
            className='grid grid-cols-1 gap-px bg-border md:grid-cols-2 md:max-xl:*:last:col-span-2 xl:grid-cols-12 xl:max-4xl:*:col-span-3 xl:max-4xl:*:nth-[-n+3]:col-span-4 4xl:grid-cols-7'>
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
                    <div className='flex h-9 items-stretch justify-between border-t border-border bg-muted/20 pe-0 ps-4'>
                        <span className='flex min-w-0 items-center truncate font-mono text-2xs leading-none text-muted-foreground'>
                            {showcase.dnaFocus}
                        </span>
                        <Button asChild size='bar' variant='outline' className='border-s border-border'>
                            <Link href={showcase.route}>예시 열기</Link>
                        </Button>
                    </div>
                </article>
            ))}
        </section>
        <ExampleCoverageMatrix />
        <GoToTopRail />
    </div>
)

export default ExamplesPage
