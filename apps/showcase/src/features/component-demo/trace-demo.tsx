import type { FC } from 'react'
import { Marker } from '@shared/ui/marker'
import { Trace, type TraceSpan } from '@shared/ui/trace'

const REQUEST_SPANS: readonly TraceSpan[] = [
    { id: 'req-1', name: 'POST /deployments', service: 'gateway', startMs: 0, durationMs: 480, status: 'ok', depth: 0 },
    { id: 'req-2', name: 'auth.verify', service: 'auth', startMs: 12, durationMs: 38, status: 'ok', depth: 1 },
    { id: 'req-3', name: 'config.load', service: 'config', startMs: 55, durationMs: 90, status: 'warn', depth: 1 },
    { id: 'req-4', name: 'db.insert', service: 'postgres', startMs: 150, durationMs: 210, status: 'error', depth: 1 },
    { id: 'req-5', name: 'retry.backoff', service: 'queue', startMs: 365, durationMs: 110, status: 'ok', depth: 2 },
]

const PIPELINE_SPANS: readonly TraceSpan[] = [
    { id: 'pipe-1', name: 'pipeline.run', service: 'ci', startMs: 0, durationMs: 1200, status: 'ok', depth: 0 },
    { id: 'pipe-2', name: 'build.bundle', service: 'ci', startMs: 20, durationMs: 640, status: 'ok', depth: 1 },
    { id: 'pipe-3', name: 'test.e2e', service: 'ci', startMs: 670, durationMs: 420, status: 'warn', depth: 1 },
    { id: 'pipe-4', name: 'deploy.canary', service: 'cd', startMs: 1100, durationMs: 100, status: 'ok', depth: 1 },
]

const REQUEST_TOTAL_MS = 480

const PIPELINE_TOTAL_MS = 1200

export const TraceDemo: FC = () => (
    <div className='flex max-w-3xl min-w-0 flex-col gap-5'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>상태별 막대 · ok / warn / error · depth 들여쓰기</p>
            <div className='min-w-0 overflow-x-auto overflow-y-hidden'>
                <Trace spans={REQUEST_SPANS} totalDurationMs={REQUEST_TOTAL_MS} className='min-w-120' />
            </div>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>카드 안 합성 · 바깥 테두리는 카드가 소유</p>
            <div className='flex min-w-0 flex-col border border-border bg-card'>
                <div className='flex h-10 items-center justify-between gap-2 border-b border-border px-3'>
                    <span className='min-w-0 truncate text-xs font-semibold text-foreground'>배포 파이프라인 실행 #482</span>
                    <Marker tone='warning' label='경고 1건' className='shrink-0' />
                </div>
                <div className='min-w-0 overflow-x-auto overflow-y-hidden'>
                    <Trace spans={PIPELINE_SPANS} totalDurationMs={PIPELINE_TOTAL_MS} className='min-w-120 border-0' />
                </div>
            </div>
        </section>
    </div>
)
