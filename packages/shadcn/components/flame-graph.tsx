'use client'

import { type FC, type KeyboardEvent, useRef, useState } from 'react'
import { useElementWidth } from '../internal/use-element-width'
import { cn } from '../lib/cn'
import { formatLabel, type SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'

const DEFAULT_LABELS: SharpeningLabels['flameGraph'] = {
    emptyMessage: '표본이 없습니다',
    reset: '처음으로',
    frameDescription: '{name}, {value}, 전체의 {percent}%',
}

const ROW_HEIGHT = 20
const MIN_FRAME_PIXELS = 1.5
const MIN_LABEL_PIXELS = 28
const TONE_LEVELS = ['bg-chart-3/35', 'bg-chart-3/45', 'bg-chart-3/55', 'bg-chart-3/65'] as const

export type FlameFrame = { name: string; value: number; self?: number; detail?: string; children: readonly FlameFrame[] }

export type FlameGraphProps = {
    root: FlameFrame
    ariaLabel: string
    formatValue?: (value: number) => string
    highlight?: string
    labels?: Partial<SharpeningLabels['flameGraph']>
    className?: string
}

type PlacedFrame = { frame: FlameFrame; path: string; depth: number; start: number; share: number; isAncestor: boolean }

const formatNumber = (value: number) => value.toLocaleString('ko-KR')

const findPath = (root: FlameFrame, path: string) => {
    const indexes = path === '' ? [] : path.split('.').map(Number)
    const found: FlameFrame[] = [root]
    for (const index of indexes) {
        const next = found.at(-1)?.children[index]
        if (next === undefined) return [root]
        found.push(next)
    }
    return found
}

const placeFrames = (root: FlameFrame, focusPath: string, smallest: number) => {
    const ancestors = findPath(root, focusPath)
    const focused = ancestors.at(-1) ?? root
    const indexes = focusPath === '' ? [] : focusPath.split('.')
    const placed: PlacedFrame[] = ancestors.slice(0, -1).map((frame, depth) => ({
        frame,
        path: indexes.slice(0, depth).join('.'),
        depth,
        start: 0,
        share: 1,
        isAncestor: true,
    }))

    const place = (frame: FlameFrame, path: string, depth: number, start: number) => {
        const share = focused.value === 0 ? 0 : frame.value / focused.value
        if (share < smallest) return
        placed.push({ frame, path, depth, start, share, isAncestor: false })
        let offset = start
        frame.children.forEach((child, index) => {
            place(child, path === '' ? String(index) : `${path}.${index}`, depth + 1, offset)
            offset += focused.value === 0 ? 0 : child.value / focused.value
        })
    }

    place(focused, focusPath, ancestors.length - 1, 0)
    return placed
}

const levelOf = (name: string) => {
    const sum = [...name].reduce((total, character) => (total * 31 + (character.codePointAt(0) ?? 0)) % 9973, 7)
    return TONE_LEVELS[sum % TONE_LEVELS.length]
}

export const FlameGraph: FC<FlameGraphProps> = ({ root, ariaLabel, formatValue = formatNumber, highlight = '', labels, className }) => {
    const plotRef = useRef<HTMLDivElement>(null)
    const [focusPath, setFocusPath] = useState('')
    const [activePath, setActivePath] = useState<string | null>(null)
    const text = useLabels('flameGraph', DEFAULT_LABELS, labels)
    const width = useElementWidth(plotRef)

    const placed = width === 0 ? [] : placeFrames(root, focusPath, MIN_FRAME_PIXELS / width)
    const depth = placed.reduce((deepest, frame) => Math.max(deepest, frame.depth), 0) + 1
    const active = placed.find(({ path }) => path === activePath)
    const shown = active?.frame ?? findPath(root, focusPath).at(-1) ?? root
    const searched = highlight.trim().toLowerCase()
    const percentOf = (value: number) => (root.value === 0 ? 0 : Math.round((value / root.value) * 1000) / 10)

    const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, current: PlacedFrame) => {
        const siblings = placed.filter((frame) => frame.depth === current.depth).toSorted((a, b) => a.start - b.start)
        const position = siblings.indexOf(current)
        const targets: Record<string, PlacedFrame | undefined> = {
            ArrowRight: siblings[position + 1],
            ArrowLeft: siblings[position - 1],
            ArrowUp: placed.findLast((frame) => frame.depth === current.depth - 1 && frame.start <= current.start + Number.EPSILON),
            ArrowDown: placed.find((frame) => frame.depth === current.depth + 1 && frame.start >= current.start - Number.EPSILON),
        }
        if (!(event.key in targets)) return
        event.preventDefault()
        const target = targets[event.key]
        if (target === undefined) return
        plotRef.current?.querySelector<HTMLButtonElement>(`[data-path='${target.path}']`)?.focus()
    }

    return (
        <div data-slot='flame-graph' className={cn('flex min-w-0 flex-col', className)}>
            <div className='flex h-9 min-w-0 items-center gap-2 border-b border-border px-3 text-2xs leading-4'>
                <span className='min-w-0 flex-1 truncate font-mono text-foreground' title={shown.name}>
                    {shown.name}
                </span>
                {shown.detail !== undefined && shown.detail !== '' && (
                    <span className='hidden min-w-0 truncate font-mono text-muted-foreground md:block'>{shown.detail}</span>
                )}
                <span className='shrink-0 font-mono text-muted-foreground tabular-nums'>
                    {formatValue(shown.value)} · {percentOf(shown.value)}%
                </span>
                {focusPath !== '' && (
                    <button
                        type='button'
                        onClick={() => setFocusPath('')}
                        className='-me-3 h-full shrink-0 cursor-pointer border-s border-border px-3 text-foreground outline-none hover:bg-muted/60 focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset'>
                        {text.reset}
                    </button>
                )}
            </div>
            <div
                ref={plotRef}
                role='group'
                aria-label={ariaLabel}
                style={{ height: root.value > 0 ? depth * ROW_HEIGHT : undefined }}
                onPointerLeave={() => setActivePath(null)}
                className='relative w-full min-w-0 overflow-hidden'>
                {root.value <= 0 && <p className='flex h-24 items-center justify-center text-xs text-muted-foreground'>{text.emptyMessage}</p>}
                {root.value > 0 &&
                    placed.map((current) => {
                        const { frame, path, start, share, isAncestor } = current
                        const isMatch = searched !== '' && frame.name.toLowerCase().includes(searched)
                        return (
                            <button
                                key={path}
                                type='button'
                                data-path={path}
                                tabIndex={path === (activePath ?? focusPath) ? 0 : -1}
                                aria-label={formatLabel(text.frameDescription, {
                                    name: frame.name,
                                    value: formatValue(frame.value),
                                    percent: percentOf(frame.value),
                                })}
                                onClick={() => setFocusPath(path)}
                                onPointerEnter={() => setActivePath(path)}
                                onFocus={() => setActivePath(path)}
                                onKeyDown={(event) => handleKeyDown(event, current)}
                                style={{
                                    top: current.depth * ROW_HEIGHT,
                                    height: ROW_HEIGHT,
                                    insetInlineStart: `${start * 100}%`,
                                    width: `${share * 100}%`,
                                }}
                                className={cn(
                                    'absolute cursor-pointer overflow-hidden border-e border-b border-card text-start font-mono text-2xs leading-4 whitespace-nowrap text-foreground outline-none',
                                    'hover:bg-foreground/25 focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset',
                                    isAncestor ? 'bg-muted text-muted-foreground' : levelOf(frame.name),
                                    searched !== '' && !isMatch && 'opacity-35',
                                    isMatch && 'bg-signal text-signal-foreground hover:bg-signal',
                                )}>
                                {share * width >= MIN_LABEL_PIXELS && <span className='block truncate px-1'>{frame.name}</span>}
                            </button>
                        )
                    })}
            </div>
        </div>
    )
}
