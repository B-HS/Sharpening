'use client'

import { type FC, type KeyboardEvent, type PointerEvent, useRef, useState } from 'react'
import { formatAxisTime, formatFullTime, niceTicks, timeTicks } from '../internal/chart-scale'
import { type ChartTone, seriesToneAt, TONE_COLOR } from '../internal/chart-tone'
import { useElementWidth } from '../internal/use-element-width'
import { cn } from '../lib/cn'
import type { SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'

const DEFAULT_LABELS: SharpeningLabels['timeSeriesChart'] = { emptyMessage: '이 시간에는 값이 없습니다', legend: '계열', missingValue: '없음' }

const DEFAULT_HEIGHT = 176
const AXIS_WIDTH = 52
const AXIS_HEIGHT = 20
const AXIS_CHARACTER_WIDTH = 7
const TOP_PADDING = 8
const END_PADDING = 8
const VALUE_TICKS = 4
const PIXELS_PER_TIME_TICK = 84
const TOOLTIP_WIDTH = 224
const TOOLTIP_GAP = 12
const MAX_TOOLTIP_ROWS = 10
const MIN_SELECTION_PIXELS = 6
const MARKER_SIZE = 7
const MIN_BAR_WIDTH = 1

export type TimeSeriesPoint = { at: number; value: number | null }

export type TimeSeries = {
    id: string
    label: string
    points: readonly TimeSeriesPoint[]
    tone?: ChartTone
    isDashed?: boolean
}

export type TimeSeriesMarker = { id: string; at: number; value: number; label: string }

export type TimeSeriesThreshold = { value: number; label: string; tone?: 'warning' | 'destructive' }

export type TimeSeriesChartProps = {
    series: readonly TimeSeries[]
    ariaLabel: string
    variant?: 'line' | 'area' | 'bar'
    isStacked?: boolean
    from?: number
    to?: number
    height?: number
    minValue?: number
    maxValue?: number
    formatValue?: (value: number) => string
    thresholds?: readonly TimeSeriesThreshold[]
    markers?: readonly TimeSeriesMarker[]
    onMarkerSelect?: (marker: TimeSeriesMarker) => void
    onRangeSelect?: (range: { from: number; to: number }) => void
    hasLegend?: boolean
    labels?: Partial<SharpeningLabels['timeSeriesChart']>
    className?: string
}

type Drawn = { id: string; label: string; color: string; isDashed: boolean; values: (number | null)[]; bases: number[]; tops: (number | null)[] }

const formatNumber = (value: number) => value.toLocaleString('ko-KR', { maximumFractionDigits: Math.abs(value) < 10 ? 2 : 0 })

const stackSeries = (series: readonly Omit<Drawn, 'bases' | 'tops'>[], isStacked: boolean): Drawn[] => {
    const totals: number[] = []
    return series.map((item) => {
        const bases = item.values.map((_, index) => (isStacked ? (totals[index] ?? 0) : 0))
        const tops = item.values.map((value, index) => (value === null ? null : (bases[index] ?? 0) + value))
        item.values.forEach((value, index) => {
            totals[index] = (totals[index] ?? 0) + (value ?? 0)
        })
        return { ...item, bases, tops }
    })
}

const findNearest = (times: readonly number[], at: number) => {
    let low = 0
    let high = times.length - 1
    while (low < high) {
        const middle = Math.floor((low + high) / 2)
        if ((times[middle] ?? 0) < at) low = middle + 1
        else high = middle
    }
    const before = times[low - 1]
    return before !== undefined && at - before < (times[low] ?? at) - at ? low - 1 : low
}

export const TimeSeriesChart: FC<TimeSeriesChartProps> = ({
    series,
    ariaLabel,
    variant = 'line',
    isStacked = false,
    from,
    to,
    height = DEFAULT_HEIGHT,
    minValue = 0,
    maxValue,
    formatValue = formatNumber,
    thresholds = [],
    markers = [],
    onMarkerSelect,
    onRangeSelect,
    hasLegend = true,
    labels,
    className,
}) => {
    const plotRef = useRef<HTMLDivElement>(null)
    const [hiddenIds, setHiddenIds] = useState<readonly string[]>([])
    const [activeIndex, setActiveIndex] = useState<number | null>(null)
    const [selection, setSelection] = useState<{ start: number; end: number } | null>(null)
    const text = useLabels('timeSeriesChart', DEFAULT_LABELS, labels)
    const width = useElementWidth(plotRef)

    const times = [...new Set(series.flatMap(({ points }) => points.map(({ at }) => at)))].toSorted((a, b) => a - b)
    const step = times.length > 1 ? Math.min(...times.slice(1).map((time, index) => time - (times[index] ?? 0))) : 0
    const isBar = variant === 'bar'
    const start = from ?? times[0] ?? 0
    const end = Math.max(start + 1, to ?? (times.at(-1) ?? 0) + (isBar ? step : 0))
    const drawn = stackSeries(
        series
            .map((item, index) => ({ ...item, color: TONE_COLOR[item.tone ?? seriesToneAt(index)], isDashed: item.isDashed === true }))
            .filter(({ id }) => !hiddenIds.includes(id))
            .map(({ points, ...item }) => {
                const byTime = new Map(points.map(({ at, value }) => [at, value]))
                return { ...item, values: times.map((time) => byTime.get(time) ?? null) }
            }),
        isStacked,
    )
    const shownValues = [
        ...drawn.flatMap(({ tops }) => tops.filter((top) => top !== null)),
        ...thresholds.map(({ value }) => value),
        ...markers.map(({ value }) => value),
    ]
    const hasValues = drawn.some(({ values }) => values.some((value) => value !== null))
    const ticks = niceTicks(Math.min(minValue, ...shownValues), Math.max(maxValue ?? minValue, ...shownValues), VALUE_TICKS)
    const lowest = ticks[0] ?? 0
    const highest = ticks.at(-1) ?? 1
    const plotWidth = Math.max(0, width - AXIS_WIDTH - END_PADDING)
    const plotHeight = height - AXIS_HEIGHT - TOP_PADDING
    const toX = (at: number) => AXIS_WIDTH + ((at - start) / (end - start)) * plotWidth
    const toY = (value: number) => TOP_PADDING + (1 - (value - lowest) / (highest - lowest)) * plotHeight
    const toTime = (x: number) => start + (Math.min(plotWidth, Math.max(0, x - AXIS_WIDTH)) / Math.max(1, plotWidth)) * (end - start)
    const barWidth = Math.max(MIN_BAR_WIDTH, (step / (end - start)) * plotWidth - 1)
    const centerOf = (time: number) => toX(isBar ? time + step / 2 : time)
    const activeTime = activeIndex === null ? undefined : times[activeIndex]
    const activeRows =
        activeIndex === null
            ? []
            : drawn
                  .map(({ id, label, color, values }) => ({ id, label, color, value: values[activeIndex] ?? null }))
                  .toSorted((a, b) => (b.value ?? Number.NEGATIVE_INFINITY) - (a.value ?? Number.NEGATIVE_INFINITY))

    const buildLine = ({ tops }: Drawn) =>
        tops
            .map((top, index) => {
                if (top === null) return ''
                const isStart = index === 0 || tops[index - 1] === null
                return `${isStart ? 'M' : 'L'}${toX(times[index] ?? 0).toFixed(1)},${toY(top).toFixed(1)}`
            })
            .join('')

    const buildArea = ({ tops, bases }: Drawn) => {
        const runs: number[][] = []
        tops.forEach((top, index) => {
            if (top === null) return
            const run = runs.at(-1)
            if (run !== undefined && run.at(-1) === index - 1) run.push(index)
            else runs.push([index])
        })
        return runs
            .map((run) => {
                const upper = run.map((index) => `${toX(times[index] ?? 0).toFixed(1)},${toY(tops[index] ?? 0).toFixed(1)}`)
                const lower = run.toReversed().map((index) => `${toX(times[index] ?? 0).toFixed(1)},${toY(bases[index] ?? 0).toFixed(1)}`)
                return `M${[...upper, ...lower].join('L')}Z`
            })
            .join('')
    }

    const readX = (event: PointerEvent<HTMLDivElement>) => event.clientX - event.currentTarget.getBoundingClientRect().left

    const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
        if (times.length === 0) return
        const x = readX(event)
        setActiveIndex(findNearest(times, toTime(x) - (isBar ? step / 2 : 0)))
        if (selection !== null) setSelection({ ...selection, end: x })
    }

    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
        if (onRangeSelect === undefined || event.button !== 0 || event.pointerType === 'touch') return
        if (event.target instanceof Element && event.target.closest('button') !== null) return
        event.currentTarget.setPointerCapture(event.pointerId)
        const x = readX(event)
        setSelection({ start: x, end: x })
    }

    const handlePointerUp = () => {
        if (selection !== null && Math.abs(selection.end - selection.start) >= MIN_SELECTION_PIXELS) {
            const [first, last] = [selection.start, selection.end].toSorted((a, b) => a - b).map(toTime)
            onRangeSelect?.({ from: Math.round(first ?? start), to: Math.round(last ?? end) })
        }
        setSelection(null)
    }

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const last = times.length - 1
        const current = activeIndex ?? last
        if (event.key === 'Enter' && activeTime !== undefined && onMarkerSelect !== undefined) {
            const [nearest] = markers.toSorted((a, b) => Math.abs(a.at - activeTime) - Math.abs(b.at - activeTime))
            if (nearest !== undefined) onMarkerSelect(nearest)
            return
        }
        const moves: Record<string, number | null> = {
            ArrowLeft: Math.max(0, current - 1),
            ArrowRight: Math.min(last, current + 1),
            Home: 0,
            End: last,
            Escape: null,
        }
        const next = moves[event.key]
        if (next === undefined || last < 0) return
        event.preventDefault()
        setActiveIndex(next)
    }

    const toggle = (id: string) => setHiddenIds(hiddenIds.includes(id) ? hiddenIds.filter((hidden) => hidden !== id) : [...hiddenIds, id])

    const tooltipX = activeTime === undefined ? 0 : centerOf(activeTime)
    const isTooltipBefore = tooltipX + TOOLTIP_GAP + TOOLTIP_WIDTH > width
    const activeSummary =
        activeTime === undefined
            ? ''
            : `${formatFullTime(activeTime)}, ${activeRows.map(({ label, value }) => `${label} ${value === null ? text.missingValue : formatValue(value)}`).join(', ')}`

    return (
        <div data-slot='time-series-chart' className={cn('flex min-w-0 flex-col', className)}>
            <div
                ref={plotRef}
                role='group'
                aria-label={ariaLabel}
                tabIndex={times.length > 0 ? 0 : undefined}
                style={{ height }}
                onPointerMove={handlePointerMove}
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                onPointerLeave={() => selection === null && setActiveIndex(null)}
                onPointerCancel={() => setSelection(null)}
                onKeyDown={handleKeyDown}
                onBlur={() => setActiveIndex(null)}
                className={cn(
                    'relative w-full min-w-0 touch-pan-y outline-none select-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset',
                    onRangeSelect !== undefined && 'cursor-crosshair',
                )}>
                {width > 0 && (
                    <svg width={width} height={height} aria-hidden='true' className='block overflow-hidden'>
                        {ticks.map((tick) => (
                            <g key={tick}>
                                <line
                                    x1={AXIS_WIDTH}
                                    x2={width - END_PADDING}
                                    y1={Math.round(toY(tick)) + 0.5}
                                    y2={Math.round(toY(tick)) + 0.5}
                                    stroke='var(--sp-border)'
                                />
                                <text
                                    x={AXIS_WIDTH - 8}
                                    y={toY(tick)}
                                    textAnchor='end'
                                    dominantBaseline='central'
                                    className='fill-muted-foreground font-mono text-2xs tabular-nums'>
                                    {formatValue(tick)}
                                </text>
                            </g>
                        ))}
                        {timeTicks(start, end, Math.max(1, Math.floor(plotWidth / PIXELS_PER_TIME_TICK))).map((tick) => {
                            const label = formatAxisTime(tick, end - start)
                            const halfWidth = (label.length * AXIS_CHARACTER_WIDTH) / 2
                            return (
                                <text
                                    key={tick}
                                    x={Math.min(width - halfWidth - 2, Math.max(AXIS_WIDTH + 10, toX(tick)))}
                                    y={height - 6}
                                    textAnchor='middle'
                                    className='fill-muted-foreground font-mono text-2xs tabular-nums'>
                                    {label}
                                </text>
                            )
                        })}
                        {isBar &&
                            drawn.map(({ id, color, tops, bases }) => (
                                <g key={id} fill={color}>
                                    {tops.map((top, index) =>
                                        top === null || top === bases[index] ? null : (
                                            <rect
                                                key={times[index]}
                                                x={toX(times[index] ?? 0)}
                                                y={toY(top)}
                                                width={barWidth}
                                                height={Math.max(1, toY(bases[index] ?? 0) - toY(top))}
                                            />
                                        ),
                                    )}
                                </g>
                            ))}
                        {variant === 'area' && drawn.map((item) => <path key={item.id} d={buildArea(item)} fill={item.color} fillOpacity={0.16} />)}
                        {!isBar &&
                            drawn.map((item) => (
                                <path
                                    key={item.id}
                                    d={buildLine(item)}
                                    fill='none'
                                    stroke={item.color}
                                    strokeWidth={1}
                                    strokeDasharray={item.isDashed ? '4 3' : undefined}
                                />
                            ))}
                        {!isBar &&
                            drawn.map(({ id, color, tops }) => (
                                <g key={id} fill={color}>
                                    {tops.map((top, index) =>
                                        top === null || (tops[index - 1] ?? null) !== null || (tops[index + 1] ?? null) !== null ? null : (
                                            <rect key={times[index]} x={toX(times[index] ?? 0) - 1.5} y={toY(top) - 1.5} width={3} height={3} />
                                        ),
                                    )}
                                </g>
                            ))}
                        {thresholds.map(({ value, label, tone = 'destructive' }) => (
                            <g key={label}>
                                <line
                                    x1={AXIS_WIDTH}
                                    x2={width - END_PADDING}
                                    y1={Math.round(toY(value)) + 0.5}
                                    y2={Math.round(toY(value)) + 0.5}
                                    stroke={TONE_COLOR[tone]}
                                    strokeDasharray='4 3'
                                />
                                <text x={width - END_PADDING} y={toY(value) - 5} textAnchor='end' fill={TONE_COLOR[tone]} className='text-2xs'>
                                    {label}
                                </text>
                            </g>
                        ))}
                        {activeTime !== undefined && (
                            <g>
                                <line
                                    x1={Math.round(centerOf(activeTime)) + 0.5}
                                    x2={Math.round(centerOf(activeTime)) + 0.5}
                                    y1={TOP_PADDING}
                                    y2={TOP_PADDING + plotHeight}
                                    stroke='var(--sp-ring)'
                                />
                                {!isBar &&
                                    drawn.map(({ id, color, tops }) => {
                                        const top = tops[activeIndex ?? 0]
                                        return top === null || top === undefined ? null : (
                                            <rect key={id} x={toX(activeTime) - 2.5} y={toY(top) - 2.5} width={5} height={5} fill={color} />
                                        )
                                    })}
                            </g>
                        )}
                        {selection !== null && (
                            <rect
                                x={Math.min(selection.start, selection.end)}
                                y={TOP_PADDING}
                                width={Math.abs(selection.end - selection.start)}
                                height={plotHeight}
                                fill='var(--sp-foreground)'
                                fillOpacity={0.12}
                            />
                        )}
                    </svg>
                )}
                {width > 0 &&
                    markers.map((marker) => (
                        <button
                            key={marker.id}
                            type='button'
                            tabIndex={-1}
                            aria-label={marker.label}
                            title={marker.label}
                            onClick={() => onMarkerSelect?.(marker)}
                            style={{
                                insetInlineStart: toX(marker.at) - MARKER_SIZE / 2,
                                top: toY(marker.value) - MARKER_SIZE / 2,
                                width: MARKER_SIZE,
                                height: MARKER_SIZE,
                            }}
                            className='absolute rotate-45 cursor-pointer border border-background bg-foreground outline-none hover:bg-signal focus-visible:bg-signal'
                        />
                    ))}
                {!hasValues && width > 0 && (
                    <p className='pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-muted-foreground'>
                        {text.emptyMessage}
                    </p>
                )}
                {activeTime !== undefined && selection === null && activeRows.length > 0 && (
                    <div
                        aria-hidden='true'
                        style={{
                            width: TOOLTIP_WIDTH,
                            insetInlineStart: isTooltipBefore ? Math.max(0, tooltipX - TOOLTIP_GAP - TOOLTIP_WIDTH) : tooltipX + TOOLTIP_GAP,
                        }}
                        className='pointer-events-none absolute top-2 z-10 border border-border bg-popover text-2xs text-popover-foreground shadow-md'>
                        <p className='border-b border-border px-2 py-1.5 font-mono text-muted-foreground tabular-nums'>
                            {formatFullTime(activeTime)}
                        </p>
                        <ul className='flex flex-col gap-1 px-2 py-1.5'>
                            {activeRows.slice(0, MAX_TOOLTIP_ROWS).map(({ id, label, color, value }) => (
                                <li key={id} className='flex items-center gap-1.5'>
                                    <span className='size-1.5 shrink-0' style={{ backgroundColor: color }} />
                                    <span className='min-w-0 flex-1 truncate'>{label}</span>
                                    <span className={cn('shrink-0 font-mono tabular-nums', (value ?? 0) === 0 && 'text-muted-foreground')}>
                                        {value === null ? text.missingValue : formatValue(value)}
                                    </span>
                                </li>
                            ))}
                            {activeRows.length > MAX_TOOLTIP_ROWS && (
                                <li className='text-muted-foreground tabular-nums'>+{activeRows.length - MAX_TOOLTIP_ROWS}</li>
                            )}
                        </ul>
                    </div>
                )}
            </div>
            <p aria-live='polite' className='sr-only'>
                {activeSummary}
            </p>
            {hasLegend && series.length > 1 && (
                <ul aria-label={text.legend} className='flex max-h-16 flex-wrap gap-x-3 gap-y-0.5 overflow-y-auto ps-3 pe-3 pb-2'>
                    {series.map(({ id, label, tone }, index) => (
                        <li key={id} className='min-w-0'>
                            <button
                                type='button'
                                aria-pressed={!hiddenIds.includes(id)}
                                onClick={() => toggle(id)}
                                className='inline-flex h-6 max-w-72 min-w-0 cursor-pointer items-center gap-1.5 border border-transparent text-2xs leading-4 text-muted-foreground outline-none hover:text-foreground focus-visible:border-ring aria-[pressed=false]:line-through aria-[pressed=false]:opacity-50'>
                                <span
                                    className='size-1.5 shrink-0'
                                    style={{ backgroundColor: TONE_COLOR[tone ?? seriesToneAt(index)] }}
                                    aria-hidden='true'
                                />
                                <span className='min-w-0 truncate'>{label}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
