import type { FC } from 'react'
import { Carousel } from '@shared/ui/carousel'
import { Chart } from '@shared/ui/chart'
import { Item } from '@shared/ui/item'

const STEP_SLIDES = [
    { id: 'build', label: '빌드', title: '빌드', body: '의존성을 설치하고 앱을 번들링합니다.' },
    { id: 'test', label: '테스트', title: '테스트', body: '단위 테스트와 타입 검사를 병렬로 실행합니다.' },
    { id: 'release', label: '배포', title: '배포', body: '검증이 끝난 산출물을 프로덕션 환경에 올립니다.' },
] as const

const SPEED_SERIES = [
    { label: '빌드', value: 94 },
    { label: '테스트', value: 128 },
    { label: '배포', value: 36, tone: 'signal' },
] as const

const RECENT_EVENTS = [
    { id: 'event-1', title: '프로덕션 배포 완료', description: 'main · 3분 전' },
    { id: 'event-2', title: '스테이징 빌드 대기 중', description: 'release/1.4 · 12분 전' },
] as const

const SLIDE_HEIGHT_CLASS = 'h-28'

const STEP_CAROUSEL_SLIDES = STEP_SLIDES.map((step) => ({
    id: step.id,
    label: step.label,
    content: (
        <div className={`flex ${SLIDE_HEIGHT_CLASS} flex-col justify-center gap-1 px-4`}>
            <p className='text-sm font-semibold text-foreground'>{step.title}</p>
            <p className='text-xs text-muted-foreground'>{step.body}</p>
        </div>
    ),
}))

const MIXED_CAROUSEL_SLIDES = [
    {
        id: 'speed',
        label: '단계별 소요 시간',
        content: (
            <div className={`${SLIDE_HEIGHT_CLASS} p-3`}>
                <Chart data={SPEED_SERIES} unit='초' ariaLabel='단계별 소요 시간' />
            </div>
        ),
    },
    {
        id: 'events',
        label: '최근 이벤트',
        content: (
            <div className={SLIDE_HEIGHT_CLASS}>
                {RECENT_EVENTS.map((event) => (
                    <Item key={event.id} title={event.title} description={event.description} />
                ))}
            </div>
        ),
    },
]

export const CarouselDemo: FC = () => (
    <div className='grid max-w-3xl gap-5 lg:grid-cols-2'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>기본 · 이전/다음 버튼 · 방향키</p>
            <Carousel slides={STEP_CAROUSEL_SLIDES} ariaLabel='배포 파이프라인 단계' />
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>슬라이드에 차트 · 목록 합성</p>
            <Carousel slides={MIXED_CAROUSEL_SLIDES} ariaLabel='파이프라인 요약' />
        </section>
    </div>
)
