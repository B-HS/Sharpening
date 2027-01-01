import type { FC } from 'react'
import { type ChartTone, TONE_COLOR } from '../internal/chart-tone'
import { cn } from '../lib/cn'

const VIEW_WIDTH = 100
const VIEW_HEIGHT = 24
const TOP_GAP = 1

export type SparklineProps = {
    values: readonly (number | null)[]
    ariaLabel: string
    variant?: 'line' | 'bar'
    tone?: ChartTone
    max?: number
    className?: string
}

export const Sparkline: FC<SparklineProps> = ({ values, ariaLabel, variant = 'line', tone = 'chart-2', max, className }) => {
    const highest = Math.max(max ?? 0, ...values.map((value) => value ?? 0), Number.EPSILON)
    const cellWidth = VIEW_WIDTH / Math.max(1, values.length)
    const toY = (value: number) => VIEW_HEIGHT - (Math.max(0, value) / highest) * (VIEW_HEIGHT - TOP_GAP)
    const toX = (index: number) => (values.length <= 1 ? VIEW_WIDTH / 2 : (index / (values.length - 1)) * VIEW_WIDTH)
    const path = values
        .map((value, index) => {
            if (value === null) return ''
            const isStart = index === 0 || values[index - 1] === null
            return `${isStart ? 'M' : 'L'}${toX(index).toFixed(2)},${toY(value).toFixed(2)}`
        })
        .join('')

    return (
        <svg
            role='img'
            aria-label={ariaLabel}
            data-slot='sparkline'
            viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
            preserveAspectRatio='none'
            className={cn('block h-6 w-full min-w-0', className)}>
            {variant === 'line' && (
                <path d={path} fill='none' stroke={TONE_COLOR[tone]} strokeWidth={1} strokeLinejoin='bevel' vectorEffect='non-scaling-stroke' />
            )}
            {variant === 'bar' &&
                values.map((value, index) =>
                    value === null || value <= 0 ? null : (
                        <rect
                            key={index}
                            x={index * cellWidth}
                            y={toY(value)}
                            width={cellWidth * 0.8}
                            height={VIEW_HEIGHT - toY(value)}
                            fill={TONE_COLOR[tone]}
                        />
                    ),
                )}
        </svg>
    )
}
