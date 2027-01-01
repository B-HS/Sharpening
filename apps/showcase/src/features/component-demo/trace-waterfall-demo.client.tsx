'use client'

import { type FC, useState } from 'react'
import { TraceWaterfall, type WaterfallSpan } from '@shared/ui/trace-waterfall'

const SPANS: readonly WaterfallSpan[] = [
    { id: 'page', parentId: null, name: 'GET /posts/[id]', service: 'web', startMs: 0, durationMs: 182, tone: 'chart-2' },
    { id: 'session', parentId: 'page', name: 'GET /session', service: 'api', startMs: 4, durationMs: 21, tone: 'chart-3' },
    { id: 'post', parentId: 'page', name: 'GET /posts/{id}', service: 'api', startMs: 28, durationMs: 96, tone: 'chart-3' },
    { id: 'select', parentId: 'post', name: 'SELECT posts', service: 'api', startMs: 33, durationMs: 12, tone: 'chart-3' },
    {
        id: 'related',
        parentId: 'post',
        name: 'SELECT related_posts',
        service: 'api',
        startMs: 47,
        durationMs: 70,
        tone: 'chart-3',
        isError: true,
        markers: [{ id: 'timeout', atMs: 115, label: 'exception: statement timeout', tone: 'warning' }],
    },
    { id: 'render', parentId: 'page', name: 'render', service: 'web', startMs: 128, durationMs: 50, tone: 'chart-2' },
]

const TOTAL_MS = 182

export const TraceWaterfallDemo: FC = () => {
    const [selectedId, setSelectedId] = useState<string | null>('related')
    const selected = SPANS.find(({ id }) => id === selectedId)

    return (
        <div className='flex max-w-3xl min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>고른 작업: {selected?.name ?? '없음'} · 방향키로 옮기고 접습니다</p>
            <div className='min-w-0 border border-border'>
                <TraceWaterfall
                    spans={SPANS}
                    totalDurationMs={TOTAL_MS}
                    ariaLabel='글 화면을 만든 작업'
                    selectedId={selectedId}
                    onSelect={setSelectedId}
                    className='h-52'
                />
            </div>
        </div>
    )
}
