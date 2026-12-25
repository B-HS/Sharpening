import { afterEach, beforeEach, describe, expect, setSystemTime, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import type { CalendarProps } from '../components/calendar'
import { click, moveFocus, pressKey } from './support/dom-events'
import { mountScene } from './support/mount-scene'
import { useDomEnvironment } from './support/rendered-labels'

const DECEMBER = new Date(2026, 11, 1)
const TODAY = new Date(2026, 11, 25, 9, 30)
const TODAY_LABEL = '2026년 12월 25일'
const YESTERDAY_LABEL = '2026년 12월 24일'
const TAB_STOP_SELECTOR = '[role="gridcell"][tabindex="0"]'
const DIMMED_DAY_SELECTOR = '.opacity-40'

const toDaySelector = (label: string) => `[aria-label="${label}"]`

const readLabels = (selector: string) => Array.from(document.querySelectorAll(selector)).map((element) => element.getAttribute('aria-label'))

const readClassNames = (label: string) => Array.from(document.querySelector(toDaySelector(label))?.classList ?? [])

const isWeekend = (date: Date) => date.getDay() % 6 === 0

const createCalendar = async (props: CalendarProps) => {
    const { Calendar } = await import('../components/calendar')

    return <Calendar defaultMonth={DECEMBER} {...props} />
}

useDomEnvironment()

beforeEach(() => {
    setSystemTime(TODAY)
})

afterEach(() => {
    setSystemTime()
})

describe('Calendar 의 새 속성을 넘기지 않을 때', () => {
    test('오늘 표시와 막힌 날이 없고 탭은 1일에 멈춘다', async () => {
        const scene = await mountScene(await createCalendar({}))

        expect(document.querySelectorAll('[aria-current], [aria-disabled]').length).toBe(0)
        expect(document.querySelectorAll(DIMMED_DAY_SELECTOR).length).toBe(0)
        expect(readLabels(TAB_STOP_SELECTOR)).toEqual(['2026년 12월 1일'])
        expect(readClassNames(TODAY_LABEL)).toEqual([
            'h-7',
            'rounded-[var(--sp-radius-control)]',
            'text-2xs',
            'font-medium',
            'tabular-nums',
            'transition-colors',
            'focus-visible:-outline-offset-1',
            'text-foreground',
            'hover:bg-muted',
        ])
        await scene.unmount()
    })
})

describe('Calendar hasTodayMark', () => {
    test('오늘에 굵기와 테두리를 주고 탭이 오늘에 멈춘다', async () => {
        const scene = await mountScene(await createCalendar({ hasTodayMark: true }))

        expect(readLabels('[aria-current="date"]')).toEqual([TODAY_LABEL])
        expect(readLabels(TAB_STOP_SELECTOR)).toEqual([TODAY_LABEL])
        expect(readClassNames(TODAY_LABEL)).toEqual(
            expect.arrayContaining(['font-semibold', 'border', 'border-border', 'outline-none', 'focus-visible:border-ring']),
        )
        expect(readClassNames(TODAY_LABEL)).not.toContain('font-medium')
        await scene.unmount()
    })

    test('고른 날이 오늘이면 채운 바탕과 굵기만 남긴다', async () => {
        const scene = await mountScene(await createCalendar({ hasTodayMark: true, selected: TODAY }))

        expect(readLabels('[aria-current="date"][aria-selected="true"]')).toEqual([TODAY_LABEL])
        expect(readClassNames(TODAY_LABEL)).toEqual(expect.arrayContaining(['bg-primary', 'font-semibold']))
        expect(readClassNames(TODAY_LABEL)).not.toContain('border')
        await scene.unmount()
    })

    test('탭은 고른 날에 먼저 멈춘다', async () => {
        const scene = await mountScene(await createCalendar({ hasTodayMark: true, selected: new Date(2026, 11, 24) }))

        expect(readLabels(TAB_STOP_SELECTOR)).toEqual([YESTERDAY_LABEL])
        await scene.unmount()
    })

    test('오늘이 없는 달에는 표시가 없고 탭은 1일에 멈춘다', async () => {
        const scene = await mountScene(await createCalendar({ hasTodayMark: true, defaultMonth: new Date(2027, 0, 1) }))

        expect(readLabels('[aria-current="date"]')).toEqual([])
        expect(readLabels(TAB_STOP_SELECTOR)).toEqual(['2027년 1월 1일'])
        await scene.unmount()
    })

    test('서버가 그린 화면에는 표시가 없다', async () => {
        const markup = renderToStaticMarkup(await createCalendar({ hasTodayMark: true }))

        expect(markup).toBe(renderToStaticMarkup(await createCalendar({})))
        expect(markup).toContain(TODAY_LABEL)
    })
})

describe('Calendar isDateDisabled', () => {
    test('그 날 00:00 의 Date 를 받아 막힌 날만 aria-disabled 로 두고 숫자만 흐리게 한다', async () => {
        const receivedDates: Date[] = []
        const scene = await mountScene(
            await createCalendar({
                isDateDisabled: (date) => {
                    receivedDates.push(date)
                    return isWeekend(date)
                },
            }),
        )

        expect(receivedDates.every((date) => date.getHours() === 0 && date.getMonth() === 11)).toBe(true)
        expect(new Set(receivedDates.map((date) => date.getDate())).size).toBe(31)
        expect(readLabels('[aria-disabled="true"]').slice(0, 3)).toEqual(['2026년 12월 5일', '2026년 12월 6일', '2026년 12월 12일'])
        expect(document.querySelectorAll('[aria-disabled="true"]').length).toBe(8)
        expect(Array.from(document.querySelectorAll(DIMMED_DAY_SELECTOR)).map((element) => element.textContent)).toEqual([
            '5',
            '6',
            '12',
            '13',
            '19',
            '20',
            '26',
            '27',
        ])
        expect(document.querySelectorAll('[role="gridcell"][disabled]').length).toBe(0)
        expect(readClassNames('2026년 12월 5일')).not.toContain('hover:bg-muted')
        expect(readClassNames('2026년 12월 5일')).not.toContain('opacity-40')
        await scene.unmount()
    })

    test('막힌 날을 눌러도 고르지 않고 다른 날은 고른다', async () => {
        const selectedDays: number[] = []
        const scene = await mountScene(
            await createCalendar({ isDateDisabled: (date) => date.getDate() === 24, onSelect: (date) => selectedDays.push(date.getDate()) }),
        )

        await click(toDaySelector(YESTERDAY_LABEL))
        await click(toDaySelector(TODAY_LABEL))

        expect(selectedDays).toEqual([25])
        await scene.unmount()
    })

    test('방향키는 막힌 날을 지나간다', async () => {
        const scene = await mountScene(await createCalendar({ selected: new Date(2026, 11, 23), isDateDisabled: (date) => date.getDate() === 24 }))

        await moveFocus(TAB_STOP_SELECTOR)
        await pressKey(TAB_STOP_SELECTOR, 'ArrowRight')
        expect(document.activeElement?.getAttribute('aria-label')).toBe(YESTERDAY_LABEL)

        await pressKey(TAB_STOP_SELECTOR, 'ArrowRight')
        expect(document.activeElement?.getAttribute('aria-label')).toBe(TODAY_LABEL)
        await scene.unmount()
    })

    test('이미 고른 날이 막힌 날이면 고른 모양 그대로 둔다', async () => {
        const scene = await mountScene(await createCalendar({ selected: TODAY, isDateDisabled: () => true }))
        const selectedDay = document.querySelector(toDaySelector(TODAY_LABEL))

        expect(selectedDay?.getAttribute('aria-disabled')).toBe('true')
        expect(selectedDay?.innerHTML).toBe('25')
        expect(readClassNames(TODAY_LABEL)).toContain('bg-primary')
        await scene.unmount()
    })
})
