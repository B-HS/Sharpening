import { afterEach, beforeEach, describe, expect, test } from 'bun:test'
import { type FC, type ReactNode, useState } from 'react'
import { ENGLISH_LABELS } from './support/english-labels'
import { click, moveFocus, pressKey } from './support/dom-events'
import { mountScene } from './support/mount-scene'
import { findHangulLabels, readRenderedLabels, useDomEnvironment } from './support/rendered-labels'

const PLOT_WIDTH = 600
const FIRST_AT = Date.UTC(2027, 0, 2, 3, 0)
const MINUTE_MS = 60_000

useDomEnvironment()

let originalObserver: typeof ResizeObserver | undefined

beforeEach(() => {
    originalObserver = globalThis.ResizeObserver
    globalThis.ResizeObserver = class {
        readonly notify: ResizeObserverCallback
        constructor(notify: ResizeObserverCallback) {
            this.notify = notify
        }
        observe() {
            this.notify([{ contentRect: { width: PLOT_WIDTH } } as ResizeObserverEntry], this)
        }
        unobserve() {}
        disconnect() {}
    }
})

afterEach(() => {
    if (originalObserver !== undefined) globalThis.ResizeObserver = originalObserver
})

const toPoints = (values: readonly (number | null)[]) => values.map((value, index) => ({ at: FIRST_AT + index * MINUTE_MS, value }))

const withScene = async (node: ReactNode, run: () => Promise<void>) => {
    const scene = await mountScene(node)
    try {
        await run()
    } finally {
        await scene.unmount()
    }
}

const readAll = (selector: string) => [...document.querySelectorAll(selector)]

describe('TimeSeriesChart', () => {
    const SERIES = [
        { id: 'a', label: '가', points: toPoints([1, null, 3, 4]) },
        { id: 'b', label: '나', points: toPoints([2, 2, 2, 2]) },
    ]

    test('없는 값에서 선을 끊는다', async () => {
        const { TimeSeriesChart } = await import('../components/time-series-chart')
        await withScene(<TimeSeriesChart series={SERIES} ariaLabel='값' />, async () => {
            const paths = readAll('svg path').map((path) => path.getAttribute('d')?.match(/M/g)?.length)
            expect(paths).toEqual([2, 1])
            expect(readAll('svg rect')).toHaveLength(1)
        })
    })

    test('쌓은 막대는 앞 계열 위에 놓인다', async () => {
        const { TimeSeriesChart } = await import('../components/time-series-chart')
        await withScene(<TimeSeriesChart series={SERIES} variant='bar' isStacked ariaLabel='값' />, async () => {
            const [first, second] = readAll('svg g[fill]').map((group) => [...group.querySelectorAll('rect')].at(-1))
            const bottom = Number(second?.getAttribute('y')) + Number(second?.getAttribute('height'))
            expect(bottom).toBeCloseTo(Number(first?.getAttribute('y')), 5)
        })
    })

    test('방향키로 시각을 고르고 값을 읽어 준다', async () => {
        const { TimeSeriesChart } = await import('../components/time-series-chart')
        await withScene(<TimeSeriesChart series={SERIES} ariaLabel='값' formatValue={(value) => `${value}건`} />, async () => {
            await moveFocus('[role="group"]')
            await pressKey('[role="group"]', 'Home')
            expect(document.querySelector('[aria-live]')?.textContent).toContain('나 2건, 가 1건')
            await pressKey('[role="group"]', 'ArrowRight')
            expect(document.querySelector('[aria-live]')?.textContent).toContain('가 없음')
            await pressKey('[role="group"]', 'Escape')
            expect(document.querySelector('[aria-live]')?.textContent).toBe('')
        })
    })

    test('범례를 누르면 계열을 숨긴다', async () => {
        const { TimeSeriesChart } = await import('../components/time-series-chart')
        await withScene(<TimeSeriesChart series={SERIES} ariaLabel='값' />, async () => {
            await click('ul button')
            expect(document.querySelector('ul button')?.getAttribute('aria-pressed')).toBe('false')
            expect(readAll('svg path')).toHaveLength(1)
        })
    })

    test('표식을 누르면 알린다', async () => {
        const { TimeSeriesChart } = await import('../components/time-series-chart')
        const selected: string[] = []
        const markers = [{ id: 'm1', at: FIRST_AT, value: 1, label: '추적 열기' }]
        await withScene(
            <TimeSeriesChart series={SERIES} ariaLabel='값' markers={markers} onMarkerSelect={({ id }) => selected.push(id)} />,
            async () => {
                await click('button[aria-label="추적 열기"]')
                await pressKey('[role="group"]', 'Home')
                await pressKey('[role="group"]', 'Enter')
                expect(selected).toEqual(['m1', 'm1'])
            },
        )
    })
})

describe('Sparkline', () => {
    test('없는 값에서 끊고 0 인 막대는 그리지 않는다', async () => {
        const { Sparkline } = await import('../components/sparkline')
        await withScene(
            <>
                <Sparkline values={[1, null, 2, 3]} ariaLabel='선' />
                <Sparkline values={[0, 5, 10]} variant='bar' ariaLabel='막대' />
            </>,
            async () => {
                expect(document.querySelector('path')?.getAttribute('d')?.match(/M/g)).toHaveLength(2)
                expect(readAll('rect').map((rect) => rect.getAttribute('y'))).toEqual(['12.5', '1'])
            },
        )
    })
})

describe('Heatmap', () => {
    test('값이 있는 칸만 그리고 큰 값을 진하게 한다', async () => {
        const { Heatmap } = await import('../components/heatmap')
        const cells = [
            { column: 0, row: 0, value: 0 },
            { column: 0, row: 1, value: 1 },
            { column: 1, row: 1, value: 4 },
        ]
        await withScene(<Heatmap columns={['a', 'b']} rows={['x', 'y']} cells={cells} ariaLabel='분포' />, async () => {
            const opacities = readAll('svg g rect').map((rect) => Number(rect.getAttribute('fill-opacity')))
            expect(opacities.map((opacity) => Math.round(opacity * 100))).toEqual([57, 100])
        })
    })
})

describe('FlameGraph', () => {
    const ROOT = {
        name: 'root',
        value: 100,
        children: [
            { name: 'left', value: 60, children: [{ name: 'leaf', value: 30, children: [] }] },
            { name: 'right', value: 40, children: [] },
        ],
    }

    test('누른 조각이 폭을 채우고 처음으로 돌아온다', async () => {
        const { FlameGraph } = await import('../components/flame-graph')
        await withScene(<FlameGraph root={ROOT} ariaLabel='함수' />, async () => {
            const widthOf = (path: string) => document.querySelector<HTMLElement>(`[data-path="${path}"]`)?.style.width
            expect([widthOf('0'), widthOf('1'), widthOf('0.0')]).toEqual(['60%', '40%', '30%'])
            await click('[data-path="0"]')
            expect([widthOf(''), widthOf('0'), widthOf('1'), widthOf('0.0')]).toEqual(['100%', '100%', undefined, '50%'])
            await pressKey('[data-path="0"]', 'ArrowDown')
            expect(document.activeElement?.getAttribute('data-path')).toBe('0.0')
            await click('[data-slot="flame-graph"] > div button')
            expect(widthOf('1')).toBe('40%')
        })
    })
})

describe('TraceWaterfall', () => {
    const SPANS = [
        { id: 'child-2', parentId: 'root', name: '둘째', service: 's', startMs: 50, durationMs: 10 },
        { id: 'root', parentId: null, name: '뿌리', service: 's', startMs: 0, durationMs: 100 },
        { id: 'child-1', parentId: 'root', name: '첫째', service: 's', startMs: 10, durationMs: 20 },
        { id: 'leaf', parentId: 'child-1', name: '잎', service: 's', startMs: 12, durationMs: 5 },
        { id: 'orphan', parentId: 'missing', name: '고아', service: 's', startMs: 5, durationMs: 5 },
    ]

    const createScene = async () => {
        const { TraceWaterfall } = await import('../components/trace-waterfall')
        const Scene: FC = () => {
            const [selectedId, setSelectedId] = useState<string | null>(null)
            return <TraceWaterfall spans={SPANS} totalDurationMs={100} ariaLabel='추적' selectedId={selectedId} onSelect={setSelectedId} />
        }
        return <Scene />
    }
    const readRows = () => readAll('[role="row"]').map((row) => `${row.id.replace('waterfall-', '')}:${row.getAttribute('aria-level')}`)
    const readSelected = () => document.querySelector('[aria-selected="true"]')?.id

    test('부모 아래에 시작한 순서로 놓는다', async () => {
        await withScene(await createScene(), async () => {
            expect(readRows()).toEqual(['root:1', 'child-1:2', 'leaf:3', 'child-2:2', 'orphan:1'])
        })
    })

    test('키보드로 고르고 접는다', async () => {
        await withScene(await createScene(), async () => {
            for (const key of ['ArrowDown', 'ArrowRight']) await pressKey('[role="treegrid"]', key)
            expect(readSelected()).toBe('waterfall-child-1')
            await pressKey('[role="treegrid"]', 'ArrowLeft')
            expect(readRows()).toEqual(['root:1', 'child-1:2', 'child-2:2', 'orphan:1'])
            await pressKey('[role="treegrid"]', 'ArrowLeft')
            expect(readSelected()).toBe('waterfall-root')
            await pressKey('[role="treegrid"]', 'End')
            expect(readSelected()).toBe('waterfall-orphan')
        })
    })

    test('서로를 부모라고 하는 작업도 한 번씩 그린다', async () => {
        const { TraceWaterfall } = await import('../components/trace-waterfall')
        const loop = [
            { id: 'a', parentId: 'b', name: 'a', service: 's', startMs: 0, durationMs: 1 },
            { id: 'b', parentId: 'a', name: 'b', service: 's', startMs: 0, durationMs: 1 },
        ]
        await withScene(<TraceWaterfall spans={loop} totalDurationMs={1} ariaLabel='추적' />, async () => {
            expect(readRows()).toEqual(['a:1', 'b:2'])
        })
    })

    test('만 개 가운데 보이는 행만 그린다', async () => {
        const { TraceWaterfall } = await import('../components/trace-waterfall')
        const many = Array.from({ length: 10_000 }, (_, index) => ({
            id: `s${index}`,
            parentId: index === 0 ? null : 's0',
            name: `작업 ${index}`,
            service: 's',
            startMs: index,
            durationMs: 1,
        }))
        await withScene(<TraceWaterfall spans={many} totalDurationMs={10_000} ariaLabel='추적' />, async () => {
            expect(readAll('[role="row"]').length).toBeLessThan(120)
            expect(document.querySelector('[role="treegrid"]')?.getAttribute('aria-rowcount')).toBe('10000')
        })
    })
})

describe('문구', () => {
    test('영어 문구를 넘기면 한글이 남지 않는다', async () => {
        const { FlameGraph } = await import('../components/flame-graph')
        const { Heatmap } = await import('../components/heatmap')
        const { TimeSeriesChart } = await import('../components/time-series-chart')
        const { TraceWaterfall } = await import('../components/trace-waterfall')
        const empty = { name: 'all', value: 0, children: [] }
        const { labels } = await readRenderedLabels(
            <>
                <TimeSeriesChart series={[]} ariaLabel='chart' labels={ENGLISH_LABELS.timeSeriesChart} />
                <Heatmap columns={[]} rows={[]} cells={[]} ariaLabel='heatmap' labels={ENGLISH_LABELS.heatmap} />
                <FlameGraph root={empty} ariaLabel='flame' labels={ENGLISH_LABELS.flameGraph} />
                <TraceWaterfall spans={[]} totalDurationMs={0} ariaLabel='trace' labels={ENGLISH_LABELS.traceWaterfall} />
            </>,
        )
        expect(labels).toEqual(expect.arrayContaining([ENGLISH_LABELS.flameGraph.emptyMessage, ENGLISH_LABELS.traceWaterfall.emptyMessage]))
        expect(findHangulLabels(labels)).toEqual([])
    })
})
