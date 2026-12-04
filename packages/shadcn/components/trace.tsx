import type { FC } from 'react'
import { cn } from '../lib/cn'
import { Marker } from './marker'

export type TraceSpan = {
    id: string
    name: string
    service: string
    startMs: number
    durationMs: number
    status: 'ok' | 'warn' | 'error'
    depth?: number
}

export type TraceProps = {
    spans: readonly TraceSpan[]
    totalDurationMs: number
    className?: string
}

const STATUS_TONE = {
    ok: 'success',
    warn: 'warning',
    error: 'destructive',
} as const

const BAR_CLASS = {
    ok: 'bg-foreground',
    warn: 'bg-warning',
    error: 'bg-destructive',
} as const

export const Trace: FC<TraceProps> = ({ spans, totalDurationMs, className }) => {
    const safeTotal = Math.max(1, totalDurationMs)

    return (
        <div data-slot='trace' className={cn('flex flex-col border border-border bg-card', className)}>
            <div className='grid grid-cols-[minmax(140px,1.2fr)_1fr_64px] items-center gap-2 border-b border-border bg-muted/45 px-3 py-1.5 text-2xs font-medium tracking-[0.025em] text-muted-foreground uppercase'>
                <span>Span</span>
                <span>Timeline ({safeTotal}ms)</span>
                <span className='text-right'>Duration</span>
            </div>
            {spans.map((span) => {
                const leftPercent = Math.min(100, (span.startMs / safeTotal) * 100)
                const widthPercent = Math.max(2, Math.min(100 - leftPercent, (span.durationMs / safeTotal) * 100))

                return (
                    <div
                        key={span.id}
                        className='grid grid-cols-[minmax(140px,1.2fr)_1fr_64px] items-center gap-2 border-b border-border px-3 py-2 text-2xs last:border-b-0 hover:bg-muted/40'>
                        <div className='flex min-w-0 items-center gap-1.5' style={{ paddingLeft: `${(span.depth ?? 0) * 12}px` }}>
                            <Marker tone={STATUS_TONE[span.status]} label={span.name} className='truncate' />
                            <span className='shrink-0 font-mono text-3xs text-muted-foreground'>{span.service}</span>
                        </div>
                        <div className='relative h-2.5 w-full bg-muted'>
                            <div
                                className={cn('absolute top-0 h-full', BAR_CLASS[span.status])}
                                style={{ left: `${leftPercent}%`, width: `${widthPercent}%` }}
                            />
                        </div>
                        <span className='text-right font-mono text-2xs text-foreground tabular-nums'>{span.durationMs}ms</span>
                    </div>
                )
            })}
        </div>
    )
}
