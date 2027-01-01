'use client'

import { type FC, useState } from 'react'
import { TimeSeriesChart, type TimeSeries } from '@shared/ui/time-series-chart'

const MINUTE_MS = 60_000
const FIRST_MINUTE = Date.UTC(2027, 0, 2, 3, 0)
const LATENCIES = [42, 44, 41, 48, 52, 47, 45, 43, 90, 118, 96, 60, 51, 46, 44, 43]
const SUCCESSES = [120, 132, 128, 140, 151, 149, 138, 120, 98, 86, 101, 124, 133, 141, 139, 136]
const ERRORS = [0, 1, 0, 2, 1, 0, 1, 3, 18, 26, 14, 4, 1, 0, 1, 0]

const toPoints = (values: readonly (number | null)[]) => values.map((value, index) => ({ at: FIRST_MINUTE + index * MINUTE_MS, value }))

const LATENCY_SERIES: readonly TimeSeries[] = [
    { id: 'api', label: 'api', points: toPoints(LATENCIES) },
    { id: 'web', label: 'web', points: toPoints(LATENCIES.map((value, index) => (index === 5 ? null : value + 24))) },
]

const REQUEST_SERIES: readonly TimeSeries[] = [
    { id: 'success', label: '성공', tone: 'chart-2', points: toPoints(SUCCESSES) },
    { id: 'error', label: '오류', tone: 'destructive', points: toPoints(ERRORS) },
]

const formatLatency = (value: number) => `${value}ms`

export const TimeSeriesChartDemo: FC = () => {
    const [selectedMinutes, setSelectedMinutes] = useState<number | null>(null)

    return (
        <div className='flex max-w-3xl min-w-0 flex-col gap-5'>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>
                    선 · 기준선과 표식 · 끌어서 범위 고르기{selectedMinutes === null ? '' : ` (${selectedMinutes}분 고름)`}
                </p>
                <div className='min-w-0 border border-border bg-card pt-2'>
                    <TimeSeriesChart
                        series={LATENCY_SERIES}
                        ariaLabel='서비스별 응답 시간'
                        formatValue={formatLatency}
                        thresholds={[{ value: 100, label: '목표 100ms', tone: 'warning' }]}
                        markers={[{ id: 'slow', at: FIRST_MINUTE + 9 * MINUTE_MS, value: 118, label: '느린 요청' }]}
                        onRangeSelect={({ from, to }) => setSelectedMinutes(Math.round((to - from) / MINUTE_MS))}
                    />
                </div>
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>쌓은 막대 · 상태 색</p>
                <div className='min-w-0 border border-border bg-card pt-2'>
                    <TimeSeriesChart series={REQUEST_SERIES} variant='bar' isStacked ariaLabel='성공과 오류의 요청 수' />
                </div>
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>값이 없을 때</p>
                <div className='min-w-0 border border-border bg-card pt-2'>
                    <TimeSeriesChart series={[]} ariaLabel='값이 없는 차트' height={120} />
                </div>
            </section>
        </div>
    )
}
