import type { FC } from 'react'
import { ChartNoAxesColumn } from 'lucide-react'
import { Chart } from '@shared/ui/chart'
import { Empty } from '@shared/ui/empty'

const REQUEST_SERIES = [
    { label: 'api-gateway', value: 12480 },
    { label: 'billing', value: 3260 },
    { label: 'media', value: 1840 },
    { label: 'notify', value: 420 },
]

const LATENCY_SERIES = [
    { label: 'api-gateway', value: 42, tone: 'chart-2' },
    { label: 'billing', value: 318, tone: 'chart-3' },
    { label: 'media', value: 1204, tone: 'signal' },
] as const

const TONE_SERIES = [
    { label: 'chart-1', value: 80, tone: 'chart-1' },
    { label: 'chart-2', value: 64, tone: 'chart-2' },
    { label: 'chart-3', value: 48, tone: 'chart-3' },
    { label: 'chart-4', value: 32, tone: 'chart-4' },
    { label: 'chart-5', value: 16, tone: 'chart-5' },
    { label: 'signal', value: 0, tone: 'signal' },
] as const

export const ChartDemo: FC = () => (
    <div className='flex max-w-3xl flex-col gap-5'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>기본 · 가장 큰 값이 100% 폭</p>
            <Chart data={REQUEST_SERIES} ariaLabel='서비스별 분당 요청 수' />
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>단위 접미사 · 톤 지정</p>
            <Chart data={LATENCY_SERIES} unit='ms' ariaLabel='서비스별 평균 응답 시간' />
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>톤 전체 · 0은 muted</p>
            <Chart data={TONE_SERIES} unit='%' ariaLabel='톤별 샘플 비율' />
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>카드 안 배치 · 데이터 없음은 Empty로 대체</p>
            <div className='border border-border bg-card'>
                <div className='flex h-9 items-center border-b border-border px-3 text-xs leading-none font-semibold'>시간대별 오류율</div>
                <Empty
                    icon={<ChartNoAxesColumn className='size-6' />}
                    title='집계된 데이터가 없습니다'
                    description='배포 후 첫 요청이 들어오면 여기에 표시됩니다.'
                    className='min-h-36'
                />
            </div>
        </section>
    </div>
)
