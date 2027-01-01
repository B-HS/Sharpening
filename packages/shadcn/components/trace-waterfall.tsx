'use client'

import { ChevronDown, ChevronRight } from 'lucide-react'
import { type FC, type KeyboardEvent, type UIEvent, useRef, useState } from 'react'
import { type ChartTone, TONE_COLOR } from '../internal/chart-tone'
import { cn } from '../lib/cn'
import { formatLabel, type SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'

const DEFAULT_LABELS: SharpeningLabels['traceWaterfall'] = {
    span: '작업',
    duration: '걸린 시간',
    expand: '펼치기',
    collapse: '접기',
    emptyMessage: '작업이 없습니다',
    hiddenCount: '{count}개 접힘',
}

const ROW_HEIGHT = 28
const OVERSCAN_ROWS = 12
const INITIAL_ROWS = 60
const INDENT_PIXELS = 12
const MAX_INDENT_DEPTH = 24
const RULER_STEPS = 4
const MIN_BAR_PERCENT = 0.15
const GRID_CLASS = 'grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)_72px] md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)_80px]'

export type WaterfallMarker = { id: string; atMs: number; label: string; tone?: ChartTone }

export type WaterfallSpan = {
    id: string
    parentId: string | null
    name: string
    service: string
    startMs: number
    durationMs: number
    tone?: ChartTone
    isError?: boolean
    markers?: readonly WaterfallMarker[]
}

export type TraceWaterfallProps = {
    spans: readonly WaterfallSpan[]
    totalDurationMs: number
    ariaLabel: string
    selectedId?: string | null
    onSelect?: (id: string) => void
    highlightedIds?: readonly string[]
    formatDuration?: (durationMs: number) => string
    labels?: Partial<SharpeningLabels['traceWaterfall']>
    className?: string
}

type TreeRow = { span: WaterfallSpan; depth: number; descendants: number; hasChildren: boolean }

const formatMilliseconds = (value: number) => {
    if (value >= 1000) return `${(value / 1000).toFixed(2)}s`
    return value >= 10 ? `${Math.round(value)}ms` : `${Number(value.toPrecision(2))}ms`
}

const buildRows = (spans: readonly WaterfallSpan[], collapsedIds: ReadonlySet<string>) => {
    const ids = new Set(spans.map(({ id }) => id))
    const childrenOf = new Map<string | null, WaterfallSpan[]>()
    for (const span of spans) {
        const parentId = span.parentId !== null && ids.has(span.parentId) && span.parentId !== span.id ? span.parentId : null
        const siblings = childrenOf.get(parentId)
        if (siblings === undefined) childrenOf.set(parentId, [span])
        else siblings.push(span)
    }
    const visited = new Set<string>()
    const rows: TreeRow[] = []

    const visit = (roots: readonly WaterfallSpan[]) => {
        const pending = roots.toReversed().map((span) => ({ span, depth: 0, isHidden: false, ancestors: [] as TreeRow[] }))
        for (let current = pending.pop(); current !== undefined; current = pending.pop()) {
            const { span, depth, isHidden, ancestors } = current
            if (visited.has(span.id)) continue
            visited.add(span.id)
            const children = (childrenOf.get(span.id) ?? []).toSorted((a, b) => a.startMs - b.startMs)
            const row = { span, depth, descendants: 0, hasChildren: children.length > 0 }
            for (const ancestor of ancestors) ancestor.descendants += 1
            if (!isHidden) rows.push(row)
            const isClosed = isHidden || collapsedIds.has(span.id)
            for (const child of children.toReversed()) {
                pending.push({ span: child, depth: depth + 1, isHidden: isClosed, ancestors: [...ancestors, row] })
            }
        }
    }

    visit((childrenOf.get(null) ?? []).toSorted((a, b) => a.startMs - b.startMs))
    visit(spans.filter(({ id }) => !visited.has(id)))
    return rows
}

export const TraceWaterfall: FC<TraceWaterfallProps> = ({
    spans,
    totalDurationMs,
    ariaLabel,
    selectedId = null,
    onSelect,
    highlightedIds,
    formatDuration = formatMilliseconds,
    labels,
    className,
}) => {
    const scrollRef = useRef<HTMLDivElement>(null)
    const [collapsedIds, setCollapsedIds] = useState<ReadonlySet<string>>(new Set())
    const [view, setView] = useState({ first: 0, count: INITIAL_ROWS })
    const text = useLabels('traceWaterfall', DEFAULT_LABELS, labels)

    const total = Math.max(Number.EPSILON, totalDurationMs)
    const rows = buildRows(spans, collapsedIds)
    const first = Math.max(0, Math.min(view.first, rows.length - 1) - OVERSCAN_ROWS)
    const shown = rows.slice(first, first + view.count + OVERSCAN_ROWS * 2)
    const selectedIndex = rows.findIndex(({ span }) => span.id === selectedId)
    const highlighted = highlightedIds === undefined ? null : new Set(highlightedIds)
    const ruler = Array.from({ length: RULER_STEPS }, (_, index) => index / RULER_STEPS)

    const toggle = (id: string, isCollapsed: boolean) => {
        const next = new Set(collapsedIds)
        if (isCollapsed) next.add(id)
        else next.delete(id)
        setCollapsedIds(next)
    }

    const handleScroll = ({ currentTarget }: UIEvent<HTMLDivElement>) => {
        const next = { first: Math.floor(currentTarget.scrollTop / ROW_HEIGHT), count: Math.ceil(currentTarget.clientHeight / ROW_HEIGHT) }
        if (next.first !== view.first || next.count !== view.count) setView(next)
    }

    const moveTo = (index: number) => {
        const target = rows[Math.min(rows.length - 1, Math.max(0, index))]
        if (target === undefined) return
        onSelect?.(target.span.id)
        const element = scrollRef.current
        if (element === null) return
        const top = rows.indexOf(target) * ROW_HEIGHT
        if (top < element.scrollTop) element.scrollTop = top
        else if (top + ROW_HEIGHT * 2 > element.scrollTop + element.clientHeight) element.scrollTop = top + ROW_HEIGHT * 2 - element.clientHeight
    }

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        const current = rows[selectedIndex]
        const parentIndex = current === undefined ? -1 : rows.findIndex(({ span }) => span.id === current.span.parentId)
        const isOpen = current !== undefined && current.hasChildren && !collapsedIds.has(current.span.id)
        const actions: Record<string, () => void> = {
            ArrowDown: () => moveTo(selectedIndex + 1),
            ArrowUp: () => moveTo(selectedIndex - 1),
            Home: () => moveTo(0),
            End: () => moveTo(rows.length - 1),
            ArrowRight: () => {
                if (current?.hasChildren === true && !isOpen) toggle(current.span.id, false)
                else if (isOpen) moveTo(selectedIndex + 1)
            },
            ArrowLeft: () => {
                if (current !== undefined && isOpen) toggle(current.span.id, true)
                else if (parentIndex >= 0) moveTo(parentIndex)
            },
        }
        const act = actions[event.key]
        if (act === undefined) return
        event.preventDefault()
        act()
    }

    return (
        <div data-slot='trace-waterfall' className={cn('flex min-h-0 min-w-0 flex-col bg-card', className)}>
            <div
                className={cn(
                    GRID_CLASS,
                    'h-7 shrink-0 items-center border-b border-border bg-muted/45 text-2xs leading-4 font-medium text-muted-foreground',
                )}>
                <span className='truncate ps-3'>{text.span}</span>
                <span aria-hidden='true' className='relative h-full border-s border-border font-mono tabular-nums'>
                    {ruler.map((share) => (
                        <span key={share} style={{ insetInlineStart: `${share * 100}%` }} className='absolute top-1.5 ps-1'>
                            {share === 0 ? '0' : formatDuration(total * share)}
                        </span>
                    ))}
                </span>
                <span className='truncate pe-3 text-end'>{text.duration}</span>
            </div>
            {rows.length === 0 && <p className='flex h-24 items-center justify-center text-xs text-muted-foreground'>{text.emptyMessage}</p>}
            {rows.length > 0 && (
                <div
                    ref={scrollRef}
                    role='treegrid'
                    aria-label={ariaLabel}
                    aria-rowcount={rows.length}
                    aria-activedescendant={selectedIndex >= 0 ? `waterfall-${selectedId}` : undefined}
                    tabIndex={0}
                    onScroll={handleScroll}
                    onKeyDown={handleKeyDown}
                    className='relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset'>
                    <div role='presentation' style={{ height: rows.length * ROW_HEIGHT }} className='relative'>
                        {shown.map(({ span, depth, descendants, hasChildren }, index) => {
                            const isCollapsed = collapsedIds.has(span.id)
                            const isSelected = span.id === selectedId
                            const startPercent = Math.min(100, Math.max(0, (span.startMs / total) * 100))
                            const widthPercent = Math.min(100 - startPercent, Math.max(MIN_BAR_PERCENT, (span.durationMs / total) * 100))
                            const Chevron = isCollapsed ? ChevronRight : ChevronDown

                            return (
                                <div
                                    key={span.id}
                                    id={`waterfall-${span.id}`}
                                    role='row'
                                    aria-level={depth + 1}
                                    aria-rowindex={first + index + 1}
                                    aria-selected={isSelected}
                                    aria-expanded={hasChildren ? !isCollapsed : undefined}
                                    onClick={() => onSelect?.(span.id)}
                                    style={{ top: (first + index) * ROW_HEIGHT, height: ROW_HEIGHT }}
                                    className={cn(
                                        GRID_CLASS,
                                        'absolute inset-x-0 cursor-pointer items-center border-b border-border/60 text-2xs leading-4 hover:bg-muted/40',
                                        isSelected && 'bg-accent hover:bg-accent',
                                        highlighted !== null && !highlighted.has(span.id) && 'opacity-40',
                                    )}>
                                    <div
                                        role='gridcell'
                                        style={{ paddingInlineStart: Math.min(depth, MAX_INDENT_DEPTH) * INDENT_PIXELS + 4 }}
                                        className='flex h-full min-w-0 items-center gap-1.5 pe-2'>
                                        {hasChildren ? (
                                            <button
                                                type='button'
                                                tabIndex={-1}
                                                aria-label={isCollapsed ? text.expand : text.collapse}
                                                onClick={(event) => {
                                                    event.stopPropagation()
                                                    toggle(span.id, !isCollapsed)
                                                }}
                                                className='flex size-4 shrink-0 cursor-pointer items-center justify-center text-muted-foreground outline-none hover:text-foreground'>
                                                <Chevron className='size-3' aria-hidden='true' />
                                            </button>
                                        ) : (
                                            <span className='size-4 shrink-0' aria-hidden='true' />
                                        )}
                                        <span
                                            className='h-3 w-0.5 shrink-0'
                                            style={{ backgroundColor: TONE_COLOR[span.tone ?? 'foreground'] }}
                                            aria-hidden='true'
                                        />
                                        <span
                                            className={cn(
                                                'min-w-0 truncate font-medium text-foreground',
                                                span.isError === true && 'text-destructive',
                                            )}
                                            title={span.name}>
                                            {span.name}
                                        </span>
                                        <span className='min-w-0 shrink-[4] truncate font-mono text-muted-foreground'>{span.service}</span>
                                        {isCollapsed && (
                                            <span className='shrink-0 text-muted-foreground tabular-nums'>
                                                {formatLabel(text.hiddenCount, { count: descendants })}
                                            </span>
                                        )}
                                    </div>
                                    <div role='gridcell' className='relative h-full border-s border-border'>
                                        {ruler.slice(1).map((share) => (
                                            <span
                                                key={share}
                                                aria-hidden='true'
                                                style={{ insetInlineStart: `${share * 100}%` }}
                                                className='absolute inset-y-0 w-px bg-border/50'
                                            />
                                        ))}
                                        <span
                                            aria-hidden='true'
                                            style={{
                                                insetInlineStart: `${startPercent}%`,
                                                width: `${widthPercent}%`,
                                                backgroundColor: TONE_COLOR[span.isError === true ? 'destructive' : (span.tone ?? 'foreground')],
                                            }}
                                            className='absolute top-2 h-3 min-w-0.5'
                                        />
                                        {span.markers?.map(({ id, atMs, label, tone = 'signal' }) => (
                                            <span
                                                key={id}
                                                title={label}
                                                style={{
                                                    insetInlineStart: `${Math.min(100, Math.max(0, (atMs / total) * 100))}%`,
                                                    backgroundColor: TONE_COLOR[tone],
                                                }}
                                                className='absolute top-1 h-5 w-0.5'
                                            />
                                        ))}
                                    </div>
                                    <span role='gridcell' className='pe-3 text-end font-mono text-foreground tabular-nums'>
                                        {formatDuration(span.durationMs)}
                                    </span>
                                </div>
                            )
                        })}
                    </div>
                </div>
            )}
        </div>
    )
}
