import type { FlameFrame } from '@shared/ui/flame-graph'
import type { HeatmapCell } from '@shared/ui/heatmap'
import type { TimeSeries, TimeSeriesMarker } from '@shared/ui/time-series-chart'
import type { WaterfallSpan } from '@shared/ui/trace-waterfall'

const MINUTE_MS = 60_000
const FIRST_MINUTE = Date.UTC(2027, 0, 2, 3, 0)
const POINT_COUNT = 30

const wave = (index: number, period: number) => Math.sin((index / period) * Math.PI * 2)

const createPoints = (read: (index: number) => number | null) =>
    Array.from({ length: POINT_COUNT }, (_, index) => ({ at: FIRST_MINUTE + index * MINUTE_MS, value: read(index) }))

export const LATENCY_SERIES: readonly TimeSeries[] = [
    { id: 'p50', label: 'p50', points: createPoints((index) => Math.round(38 + wave(index, 12) * 6)) },
    { id: 'p95', label: 'p95', points: createPoints((index) => Math.round(120 + wave(index, 9) * 24 + (index > 18 && index < 23 ? 90 : 0))) },
    { id: 'p99', label: 'p99', isDashed: true, points: createPoints((index) => (index === 8 ? null : Math.round(210 + wave(index, 7) * 30))) },
]

export const LATENCY_MARKERS: readonly TimeSeriesMarker[] = [
    { id: 'slow-1', at: FIRST_MINUTE + 20 * MINUTE_MS, value: 228, label: '느린 요청의 추적 열기' },
]

export const REQUEST_SERIES: readonly TimeSeries[] = [
    { id: 'ok', label: '성공', tone: 'chart-2', points: createPoints((index) => Math.round(180 + wave(index, 14) * 40)) },
    { id: 'error', label: '오류', tone: 'destructive', points: createPoints((index) => (index > 18 && index < 23 ? 22 : index % 6)) },
]

export const SERVICE_TRENDS = [
    { id: 'gateway', name: 'edge-gateway', requests: '1,284', values: REQUEST_SERIES[0]?.points.map(({ value }) => value) ?? [] },
    {
        id: 'billing',
        name: 'billing-worker',
        requests: '312',
        values: createPoints((index) => Math.round(20 + wave(index, 8) * 12)).map(({ value }) => value),
    },
    { id: 'media', name: 'media-resizer', requests: '0', values: createPoints(() => 0).map(({ value }) => value) },
] as const

export const HEATMAP_ROWS = ['5ms', '10ms', '25ms', '50ms', '100ms', '250ms', '500ms', '1s'] as const
export const HEATMAP_COLUMNS = Array.from({ length: POINT_COUNT }, (_, index) => `12:${String(index).padStart(2, '0')}`)
export const HEATMAP_CELLS: readonly HeatmapCell[] = HEATMAP_COLUMNS.flatMap((_, column) =>
    HEATMAP_ROWS.flatMap((_row, row) => {
        const center = 3 + wave(column, 15) + (column > 18 && column < 23 ? 2 : 0)
        const value = Math.round(90 * Math.exp(-((row - center) ** 2) / 1.6))
        return value > 0 ? [{ column, row, value }] : []
    }),
)

export const TRACE_DURATION_MS = 480
export const TRACE_SPANS: readonly WaterfallSpan[] = [
    { id: 'a', parentId: null, name: 'POST /deployments', service: 'edge-gateway', startMs: 0, durationMs: 480, tone: 'chart-2' },
    { id: 'b', parentId: 'a', name: 'auth.verify', service: 'auth', startMs: 12, durationMs: 38, tone: 'chart-3' },
    { id: 'c', parentId: 'a', name: 'deploy.create', service: 'control-plane', startMs: 55, durationMs: 410, tone: 'chart-4' },
    { id: 'd', parentId: 'c', name: 'SELECT quotas', service: 'control-plane', startMs: 62, durationMs: 24, tone: 'chart-4' },
    {
        id: 'e',
        parentId: 'c',
        name: 'INSERT deployments',
        service: 'control-plane',
        startMs: 92,
        durationMs: 210,
        tone: 'chart-4',
        isError: true,
        markers: [{ id: 'e-1', atMs: 298, label: 'exception: lock wait timeout', tone: 'warning' }],
    },
    { id: 'f', parentId: 'c', name: 'INSERT deployments (재시도)', service: 'control-plane', startMs: 340, durationMs: 42, tone: 'chart-4' },
    { id: 'g', parentId: 'c', name: 'queue.publish', service: 'control-plane', startMs: 392, durationMs: 60, tone: 'chart-4' },
]

export const PROFILE_ROOT: FlameFrame = {
    name: '전체',
    value: 1000,
    children: [
        {
            name: 'main',
            detail: 'src/main.rs',
            value: 920,
            children: [
                {
                    name: 'handle_request',
                    detail: 'src/router.rs',
                    value: 640,
                    children: [
                        {
                            name: 'parse_json',
                            detail: 'src/json.rs',
                            value: 260,
                            children: [{ name: 'read_string', detail: 'src/json.rs', value: 180, children: [] }],
                        },
                        {
                            name: 'query_database',
                            detail: 'src/store.rs',
                            value: 300,
                            children: [{ name: 'encode_row', detail: 'src/store.rs', value: 120, children: [] }],
                        },
                    ],
                },
                { name: 'compress_body', detail: 'src/gzip.rs', value: 210, children: [] },
            ],
        },
        { name: 'collect_garbage', value: 80, children: [] },
    ],
}
