'use client'

import { type FC, type PointerEvent, useRef, useState } from 'react'
import { type ChartTone, TONE_COLOR } from '../internal/chart-tone'
import { useElementWidth } from '../internal/use-element-width'
import { cn } from '../lib/cn'
import type { SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'

const DEFAULT_LABELS: SharpeningLabels['heatmap'] = { emptyMessage: '이 시간에는 값이 없습니다' }

const DEFAULT_HEIGHT = 176
const AXIS_WIDTH = 64
const AXIS_HEIGHT = 20
const AXIS_CHARACTER_WIDTH = 7
const TOP_PADDING = 8
const END_PADDING = 8
const PIXELS_PER_COLUMN_LABEL = 84
const PIXELS_PER_ROW_LABEL = 28
const LOWEST_OPACITY = 0.14
const TOOLTIP_WIDTH = 176
const TOOLTIP_GAP = 12

export type HeatmapCell = { column: number; row: number; value: number }

export type HeatmapProps = {
    columns: readonly string[]
    rows: readonly string[]
    cells: readonly HeatmapCell[]
    ariaLabel: string
    tone?: ChartTone
    height?: number
    formatValue?: (value: number) => string
    onCellSelect?: (cell: HeatmapCell) => void
    labels?: Partial<SharpeningLabels['heatmap']>
    className?: string
}

const formatNumber = (value: number) => value.toLocaleString('ko-KR', { maximumFractionDigits: 2 })

export const Heatmap: FC<HeatmapProps> = ({
    columns,
    rows,
    cells,
    ariaLabel,
    tone = 'chart-3',
    height = DEFAULT_HEIGHT,
    formatValue = formatNumber,
    onCellSelect,
    labels,
    className,
}) => {
    const plotRef = useRef<HTMLDivElement>(null)
    const [active, setActive] = useState<{ column: number; row: number } | null>(null)
    const text = useLabels('heatmap', DEFAULT_LABELS, labels)
    const width = useElementWidth(plotRef)

    const plotWidth = Math.max(0, width - AXIS_WIDTH - END_PADDING)
    const plotHeight = height - AXIS_HEIGHT - TOP_PADDING
    const cellWidth = plotWidth / Math.max(1, columns.length)
    const cellHeight = plotHeight / Math.max(1, rows.length)
    const highest = Math.max(Number.EPSILON, ...cells.map(({ value }) => value))
    const columnEvery = Math.max(1, Math.ceil(PIXELS_PER_COLUMN_LABEL / Math.max(1, cellWidth)))
    const rowEvery = Math.max(1, Math.ceil(PIXELS_PER_ROW_LABEL / Math.max(1, cellHeight)))
    const toX = (column: number) => AXIS_WIDTH + column * cellWidth
    const toY = (row: number) => TOP_PADDING + plotHeight - (row + 1) * cellHeight
    const activeCell = active === null ? undefined : cells.find(({ column, row }) => column === active.column && row === active.row)
    const tooltipX = active === null ? 0 : toX(active.column) + cellWidth
    const isTooltipBefore = tooltipX + TOOLTIP_GAP + TOOLTIP_WIDTH > width

    const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
        const box = event.currentTarget.getBoundingClientRect()
        const column = Math.floor((event.clientX - box.left - AXIS_WIDTH) / Math.max(1, cellWidth))
        const row = Math.floor((TOP_PADDING + plotHeight - (event.clientY - box.top)) / Math.max(1, cellHeight))
        const isInside = column >= 0 && column < columns.length && row >= 0 && row < rows.length
        setActive(isInside ? { column, row } : null)
    }

    return (
        <div data-slot='heatmap' className={cn('min-w-0', className)}>
            <div
                ref={plotRef}
                role='img'
                aria-label={ariaLabel}
                style={{ height }}
                onPointerMove={handlePointerMove}
                onPointerLeave={() => setActive(null)}
                onClick={() => activeCell !== undefined && onCellSelect?.(activeCell)}
                className={cn('relative w-full min-w-0', onCellSelect !== undefined && activeCell !== undefined && 'cursor-pointer')}>
                {width > 0 && (
                    <svg width={width} height={height} aria-hidden='true' className='block overflow-hidden'>
                        <rect x={AXIS_WIDTH} y={TOP_PADDING} width={plotWidth} height={plotHeight} fill='var(--sp-muted)' fillOpacity={0.35} />
                        {rows.map((label, row) =>
                            row % rowEvery === 0 ? (
                                <text
                                    key={label}
                                    x={AXIS_WIDTH - 8}
                                    y={toY(row) + cellHeight / 2}
                                    textAnchor='end'
                                    dominantBaseline='central'
                                    className='fill-muted-foreground font-mono text-2xs tabular-nums'>
                                    {label}
                                </text>
                            ) : null,
                        )}
                        {columns.map((label, column) =>
                            column % columnEvery === Math.floor(columnEvery / 2) ? (
                                <text
                                    key={`${label}-${column}`}
                                    x={Math.min(width - (label.length * AXIS_CHARACTER_WIDTH) / 2 - 2, toX(column) + cellWidth / 2)}
                                    y={height - 6}
                                    textAnchor='middle'
                                    className='fill-muted-foreground font-mono text-2xs tabular-nums'>
                                    {label}
                                </text>
                            ) : null,
                        )}
                        <g fill={TONE_COLOR[tone]}>
                            {cells.map(({ column, row, value }) =>
                                value <= 0 ? null : (
                                    <rect
                                        key={`${column}:${row}`}
                                        x={toX(column)}
                                        y={toY(row)}
                                        width={Math.max(1, cellWidth - 1)}
                                        height={Math.max(1, cellHeight - 1)}
                                        fillOpacity={LOWEST_OPACITY + (1 - LOWEST_OPACITY) * Math.sqrt(value / highest)}
                                    />
                                ),
                            )}
                        </g>
                        {active !== null && (
                            <rect
                                x={toX(active.column) - 0.5}
                                y={toY(active.row) - 0.5}
                                width={Math.max(1, cellWidth)}
                                height={Math.max(1, cellHeight)}
                                fill='none'
                                stroke='var(--sp-foreground)'
                            />
                        )}
                    </svg>
                )}
                {cells.length === 0 && width > 0 && (
                    <p className='pointer-events-none absolute inset-0 flex items-center justify-center text-xs text-muted-foreground'>
                        {text.emptyMessage}
                    </p>
                )}
                {active !== null && (
                    <div
                        aria-hidden='true'
                        style={{
                            width: TOOLTIP_WIDTH,
                            insetInlineStart: isTooltipBefore
                                ? Math.max(0, toX(active.column) - TOOLTIP_GAP - TOOLTIP_WIDTH)
                                : tooltipX + TOOLTIP_GAP,
                        }}
                        className='pointer-events-none absolute top-2 z-10 flex flex-col gap-1 border border-border bg-popover px-2 py-1.5 text-2xs text-popover-foreground shadow-md'>
                        <span className='font-mono text-muted-foreground tabular-nums'>{columns[active.column]}</span>
                        <span className='flex items-center justify-between gap-2 font-mono tabular-nums'>
                            <span>{rows[active.row]}</span>
                            <span className={cn(activeCell === undefined && 'text-muted-foreground')}>{formatValue(activeCell?.value ?? 0)}</span>
                        </span>
                    </div>
                )}
            </div>
        </div>
    )
}
