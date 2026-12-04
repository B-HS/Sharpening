import type { FC } from 'react'
import { cn } from '../lib/cn'

export type ChartDatum = {
    label: string
    value: number
    tone?: 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5' | 'signal'
}

export type ChartProps = {
    data: readonly ChartDatum[]
    unit?: string
    ariaLabel: string
    className?: string
}

const TONE_CLASS = {
    'chart-1': 'bg-chart-1',
    'chart-2': 'bg-chart-2',
    'chart-3': 'bg-chart-3',
    'chart-4': 'bg-chart-4',
    'chart-5': 'bg-chart-5',
    signal: 'bg-signal',
} as const

export const Chart: FC<ChartProps> = ({ data, unit = '', ariaLabel, className }) => {
    const maxValue = Math.max(1, ...data.map((item) => Math.max(0, item.value)))

    return (
        <div role='img' aria-label={ariaLabel} data-slot='chart' className={cn('flex flex-col gap-2', className)}>
            {data.map((item) => {
                const safeValue = Math.max(0, item.value)
                const percent = Math.min(100, Math.round((safeValue / maxValue) * 100))
                const barClass = TONE_CLASS[item.tone ?? 'chart-1']

                return (
                    <div key={item.label} className='grid grid-cols-[72px_1fr_56px] items-center gap-2 text-2xs tabular-nums'>
                        <span className='truncate text-muted-foreground'>{item.label}</span>
                        <div className='h-3 w-full bg-muted'>
                            <div className={cn('h-full transition-[width] duration-240 ease-standard', barClass)} style={{ width: `${percent}%` }} />
                        </div>
                        <span className={cn('text-right font-mono font-medium', item.value === 0 ? 'text-muted-foreground' : 'text-foreground')}>
                            {item.value.toLocaleString('ko-KR')}
                            {unit}
                        </span>
                    </div>
                )
            })}
        </div>
    )
}
