import type { FC } from 'react'
import { Marker } from '@shared/ui/marker'

const TONES = ['neutral', 'signal', 'success', 'warning', 'destructive'] as const

const SERVICE_ROWS = [
    { id: 'svc-1', name: 'api-gateway', tone: 'success', label: '정상', count: 12 },
    { id: 'svc-2', name: 'billing-worker', tone: 'warning', label: '지연', count: 3 },
    { id: 'svc-3', name: 'search-indexer', tone: 'destructive', label: '장애', count: 1 },
    { id: 'svc-4', name: 'report-exporter', tone: 'neutral', label: '대기', count: 0 },
] as const

const PENDING_COUNT = 0

const RUNNING_COUNT = 4

export const MarkerDemo: FC = () => (
    <div className='flex max-w-2xl min-w-0 flex-col gap-5'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>tone</p>
            <div className='flex flex-wrap items-center gap-x-4 gap-y-2'>
                {TONES.map((tone) => (
                    <Marker key={tone} tone={tone} label={tone} />
                ))}
            </div>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>목록 행 · 상태와 개수</p>
            <ul className='flex flex-col border border-border bg-card'>
                {SERVICE_ROWS.map((row) => (
                    <li key={row.id} className='flex h-9 items-center gap-3 border-b border-border px-3 last:border-b-0'>
                        <span className='min-w-0 flex-1 truncate font-mono text-xs text-foreground'>{row.name}</span>
                        <Marker tone={row.tone} label={row.label} className='shrink-0' />
                        <span
                            className={
                                row.count === 0
                                    ? 'w-6 shrink-0 text-right font-mono text-2xs text-muted-foreground tabular-nums'
                                    : 'w-6 shrink-0 text-right font-mono text-2xs text-foreground tabular-nums'
                            }>
                            {row.count}
                        </span>
                    </li>
                ))}
            </ul>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>바 안의 상태 셀</p>
            <div className='flex h-10 items-stretch border border-border bg-card'>
                <span className='flex min-w-0 flex-1 items-center px-3 text-xs font-semibold text-foreground'>
                    <span className='truncate'>작업 큐</span>
                </span>
                <span className='flex shrink-0 items-center border-l border-border px-3'>
                    <Marker tone='signal' label={`실행 중 ${RUNNING_COUNT}`} />
                </span>
                <span className='flex shrink-0 items-center border-l border-border px-3'>
                    <Marker tone='neutral' label={`대기 ${PENDING_COUNT}`} className='text-muted-foreground' />
                </span>
            </div>
        </section>
    </div>
)
