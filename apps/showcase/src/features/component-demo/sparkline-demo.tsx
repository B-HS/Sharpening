import type { FC } from 'react'
import { Sparkline } from '@shared/ui/sparkline'

const RISING = [4, 6, 5, 9, 12, 10, 15, 18, 17, 22, 21, 26]
const WITH_GAP = [12, 14, 11, null, null, 9, 13, 16, 14, 12, 15, 13]
const FAILURES = [0, 0, 1, 0, 4, 9, 3, 0, 0, 1, 0, 0]

const ROWS = [
    { id: 'requests', label: '요청', total: '165', values: RISING, variant: 'line', tone: 'chart-2' },
    { id: 'latency', label: '응답 시간', total: '13ms', values: WITH_GAP, variant: 'line', tone: 'chart-3' },
    { id: 'failures', label: '오류', total: '18', values: FAILURES, variant: 'bar', tone: 'destructive' },
] as const

export const SparklineDemo: FC = () => (
    <ul className='max-w-md min-w-0 border border-border bg-card'>
        {ROWS.map(({ id, label, total, values, variant, tone }) => (
            <li
                key={id}
                className='grid h-12 grid-cols-[72px_minmax(0,1fr)_56px] items-center gap-3 border-b border-border px-3 text-xs last:border-b-0'>
                <span className='truncate font-medium text-foreground'>{label}</span>
                <Sparkline values={values} variant={variant} tone={tone} ariaLabel={`최근 12분의 ${label} 추이`} />
                <span className='text-end font-mono tabular-nums'>{total}</span>
            </li>
        ))}
    </ul>
)
