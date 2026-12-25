import type { FC } from 'react'
import { cn } from '../lib/cn'
import { resolveLabels, type SharpeningLabels } from '../lib/labels'

const DEFAULT_LABELS: SharpeningLabels['trace'] = { span: 'Span', timeline: 'Timeline', duration: 'Duration' }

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
    labels?: Partial<SharpeningLabels['trace']>
    className?: string
}

const DOT_CLASS = {
    ok: 'bg-success',
    warn: 'bg-warning',
    error: 'bg-destructive',
} as const

const BAR_CLASS = {
    ok: 'bg-foreground',
    warn: 'bg-warning',
    error: 'bg-destructive',
} as const

export const Trace: FC<TraceProps> = ({ spans, totalDurationMs, labels, className }) => {
    const text = resolveLabels(DEFAULT_LABELS, labels)
    const safeTotal = Math.max(1, totalDurationMs)

    return (
        <div data-slot='trace' className={cn('flex flex-col border border-border bg-card', className)}>
            <div className='grid h-7 grid-cols-[minmax(140px,1.2fr)_1fr_64px] items-center gap-2 border-b border-border bg-muted/45 px-3 text-2xs leading-4 font-medium tracking-[0.025em] text-muted-foreground uppercase'>
                <span>{text.span}</span>
                <span className='tabular-nums'>
                    {`${text.timeline} `}
                    <span className='normal-case'>({safeTotal}ms)</span>
                </span>
                <span className='text-end'>{text.duration}</span>
            </div>
            {spans.map((span) => {
                const leftPercent = Math.min(100, (span.startMs / safeTotal) * 100)
                const widthPercent = Math.max(2, Math.min(100 - leftPercent, (span.durationMs / safeTotal) * 100))

                return (
                    <div
                        key={span.id}
                        className='grid h-8 grid-cols-[minmax(140px,1.2fr)_1fr_64px] items-center gap-2 border-b border-border px-3 text-2xs leading-4 last:border-b-0 hover:bg-muted/40'>
                        <div className='flex min-w-0 items-center gap-1.5' style={{ paddingInlineStart: `${(span.depth ?? 0) * 12}px` }}>
                            <span className={cn('size-1.5 shrink-0', DOT_CLASS[span.status])} aria-hidden='true' />
                            <span className='min-w-0 truncate font-medium text-foreground'>{span.name}</span>
                            <span className='shrink-0 font-mono text-3xs text-muted-foreground'>{span.service}</span>
                        </div>
                        <div className='relative h-2.5 w-full bg-muted'>
                            <div
                                className={cn('absolute top-0 h-full', BAR_CLASS[span.status])}
                                style={{ left: `${leftPercent}%`, width: `${widthPercent}%` }}
                            />
                        </div>
                        <span className='text-end font-mono text-2xs text-foreground tabular-nums'>{span.durationMs}ms</span>
                    </div>
                )
            })}
        </div>
    )
}
