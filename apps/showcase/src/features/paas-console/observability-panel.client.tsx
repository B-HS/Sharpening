'use client'

import { type FC, useState } from 'react'
import {
    HEATMAP_CELLS,
    HEATMAP_COLUMNS,
    HEATMAP_ROWS,
    LATENCY_MARKERS,
    LATENCY_SERIES,
    PROFILE_ROOT,
    REQUEST_SERIES,
    SERVICE_TRENDS,
    TRACE_DURATION_MS,
    TRACE_SPANS,
} from '@entities/observability/observability.constant'
import { FlameGraph } from '@shared/ui/flame-graph'
import { Heatmap } from '@shared/ui/heatmap'
import { Sparkline } from '@shared/ui/sparkline'
import { TimeSeriesChart } from '@shared/ui/time-series-chart'
import { TraceWaterfall } from '@shared/ui/trace-waterfall'

const PANEL_CLASS = 'flex min-w-0 flex-col bg-card'
const PANEL_TITLE_CLASS = 'flex h-9 shrink-0 items-center border-b border-border px-3 text-xs font-semibold text-foreground'

const formatLatency = (value: number) => `${value}ms`

export const ObservabilityPanel: FC = () => {
    const [selectedId, setSelectedId] = useState<string | null>(TRACE_SPANS[0]?.id ?? null)

    return (
        <div className='grid grid-cols-1 gap-px bg-border lg:grid-cols-2'>
            <section className={PANEL_CLASS}>
                <h3 className={PANEL_TITLE_CLASS}>응답 시간</h3>
                <TimeSeriesChart
                    series={LATENCY_SERIES}
                    markers={LATENCY_MARKERS}
                    thresholds={[{ value: 200, label: '목표 200ms', tone: 'warning' }]}
                    ariaLabel='응답 시간의 백분위수'
                    formatValue={formatLatency}
                    className='pt-2'
                />
            </section>
            <section className={PANEL_CLASS}>
                <h3 className={PANEL_TITLE_CLASS}>요청 수</h3>
                <TimeSeriesChart series={REQUEST_SERIES} variant='bar' isStacked ariaLabel='성공과 오류의 요청 수' className='pt-2' />
            </section>
            <section className={PANEL_CLASS}>
                <h3 className={PANEL_TITLE_CLASS}>응답 시간의 분포</h3>
                <Heatmap
                    columns={HEATMAP_COLUMNS}
                    rows={HEATMAP_ROWS}
                    cells={HEATMAP_CELLS}
                    ariaLabel='시간에 따른 응답 시간의 분포'
                    className='pt-2 pb-2'
                />
            </section>
            <section className={PANEL_CLASS}>
                <h3 className={PANEL_TITLE_CLASS}>서비스별 추이</h3>
                <ul>
                    {SERVICE_TRENDS.map(({ id, name, requests, values }) => (
                        <li
                            key={id}
                            className='grid h-14 grid-cols-[minmax(0,1fr)_minmax(0,1fr)_64px] items-center gap-3 border-b border-border px-3 text-xs last:border-b-0'>
                            <span className='truncate font-medium text-foreground'>{name}</span>
                            <Sparkline values={values} ariaLabel={`${name}의 요청 추이`} />
                            <span
                                className={
                                    requests === '0' ? 'text-end font-mono text-muted-foreground tabular-nums' : 'text-end font-mono tabular-nums'
                                }>
                                {requests}
                            </span>
                        </li>
                    ))}
                </ul>
            </section>
            <section className={PANEL_CLASS}>
                <h3 className={PANEL_TITLE_CLASS}>배포 요청의 추적</h3>
                <TraceWaterfall
                    spans={TRACE_SPANS}
                    totalDurationMs={TRACE_DURATION_MS}
                    ariaLabel='배포 요청의 작업'
                    selectedId={selectedId}
                    onSelect={setSelectedId}
                    className='h-60'
                />
            </section>
            <section className={PANEL_CLASS}>
                <h3 className={PANEL_TITLE_CLASS}>CPU 프로파일</h3>
                <FlameGraph root={PROFILE_ROOT} ariaLabel='CPU 시간을 쓴 함수' className='pb-3' />
            </section>
        </div>
    )
}
