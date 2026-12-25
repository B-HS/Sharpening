import { afterEach, beforeEach, describe, expect, setSystemTime, test } from 'bun:test'
import { createRef, useState, type FC } from 'react'
import type { DatePickerProps } from '../components/date-picker'
import { formatDate } from '../lib/date'
import { blurWindow, click, moveFocus, pressKey, pressMouse, typeText, waitForTimers } from './support/dom-events'
import { ENGLISH_LABELS } from './support/english-labels'
import { mountScene } from './support/mount-scene'
import { findHangulLabels, useDomEnvironment } from './support/rendered-labels'
import { withEnglishLabels } from './support/with-english-labels'

const TODAY = new Date(2026, 11, 25, 9, 30)
const INITIAL_DATE = new Date(2026, 11, 18)
const TRIGGER_SELECTOR = '[data-slot="date-picker"]'
const CONTENT_SELECTOR = '[data-slot="popover-content"]'
const INPUT_SELECTOR = `${CONTENT_SELECTOR} input`
const ERROR_SELECTOR = `${CONTENT_SELECTOR} [role="alert"]`
const HEADING_SELECTOR = `${CONTENT_SELECTOR} [data-slot="calendar"] .font-semibold`
const NEXT_MONTH_SELECTOR = '[aria-label="다음 달"]'
const PREVIOUS_MONTH_SELECTOR = '[aria-label="이전 달"]'
const CHRISTMAS_SELECTOR = '[aria-label="2026년 12월 25일"]'
const COMPOSITION_KEY_CODE = 229
const HIDDEN_INPUT_SELECTOR = 'input[type="hidden"]'
const INVALID_MESSAGE = 'YYYY.MM.DD 형식의 올바른 날짜를 입력하세요.'
const UNAVAILABLE_MESSAGE = '고를 수 없는 날짜입니다.'
const CLEARED = '비움'

type PickerSceneProps = Omit<DatePickerProps, 'value' | 'onChange' | 'onClear'> & {
    initialDate?: Date
    isClearable?: boolean
    isValueKept?: boolean
}

const createPicker = async ({ initialDate, isClearable = false, isValueKept = false, ...props }: PickerSceneProps = {}) => {
    const { DatePicker } = await import('../components/date-picker')
    const changes: string[] = []

    const PickerScene: FC = () => {
        const [date, setDate] = useState(initialDate)

        const handleChange = (nextDate: Date) => {
            changes.push(formatDate(nextDate, 'YYYY-MM-DD'))

            if (!isValueKept) {
                setDate(nextDate)
            }
        }

        const handleClear = () => {
            changes.push(CLEARED)
            setDate(undefined)
        }

        return (
            <DatePicker
                hasDateInput
                dateFormat='YYYY.MM.DD'
                {...props}
                value={date}
                onChange={handleChange}
                onClear={isClearable ? handleClear : undefined}
            />
        )
    }

    return { changes, node: <PickerScene /> }
}

const openPicker = async (props?: PickerSceneProps) => {
    const { changes, node } = await createPicker(props)
    const scene = await mountScene(
        <>
            {node}
            <button type='button' data-slot='outside' />
        </>,
    )
    await click(TRIGGER_SELECTOR)
    await waitForTimers()

    return { changes, unmount: scene.unmount }
}

const pressOutside = async () => {
    await pressMouse('[data-slot="outside"]')
    await click('[data-slot="outside"]')
    await waitForTimers()
}

const readPicker = () => ({
    isOpen: document.querySelector(CONTENT_SELECTOR) !== null,
    trigger: document.querySelector(TRIGGER_SELECTOR)?.textContent,
    typed: document.querySelector<HTMLInputElement>(INPUT_SELECTOR)?.value,
    error: document.querySelector(ERROR_SELECTOR)?.textContent ?? null,
})

const readHeading = () => document.querySelector(HEADING_SELECTOR)?.textContent

const readFocusedLabel = () => document.activeElement?.getAttribute('aria-label')

const isEvenDate = (date: Date) => date.getDate() % 2 === 0

useDomEnvironment()

beforeEach(() => {
    setSystemTime(TODAY)
})

afterEach(() => {
    setSystemTime()
})

describe('DatePicker 의 새 속성을 넘기지 않을 때', () => {
    test('입력 줄, 숨은 입력, 창 이름이 없고 첫 버튼에 초점이 간다', async () => {
        const { unmount } = await openPicker({ initialDate: INITIAL_DATE, hasDateInput: undefined, dateFormat: undefined })

        expect(document.querySelectorAll('input').length).toBe(0)
        expect(document.querySelector(CONTENT_SELECTOR)?.hasAttribute('aria-label')).toBe(false)
        expect(document.querySelector(`${CONTENT_SELECTOR} > [data-slot="calendar"]`) !== null).toBe(true)
        expect(document.querySelector(CONTENT_SELECTOR)?.classList.contains('overflow-y-auto')).toBe(false)
        expect(document.querySelector(TRIGGER_SELECTOR)?.textContent).toBe('2026-12-18')
        expect(readFocusedLabel()).toBe('이전 달')
        await unmount()
    })

    test('날짜를 누르면 onChange 를 부르고 닫은 뒤 트리거로 초점을 돌려준다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE, hasDateInput: undefined })

        await click(CHRISTMAS_SELECTOR)
        await waitForTimers()

        expect(changes).toEqual(['2026-12-25'])
        expect(readPicker().isOpen).toBe(false)
        expect(document.activeElement?.getAttribute('data-slot')).toBe('date-picker')
        await unmount()
    })
})

describe('DatePicker 트리거와 폼', () => {
    test('dateFormat 은 트리거의 글자와 이름에 쓰이고 폼 값은 YYYY-MM-DD 다', async () => {
        const { node } = await createPicker({ initialDate: INITIAL_DATE, ariaLabel: '시작 날짜', name: 'startDate' })
        const scene = await mountScene(<form>{node}</form>)

        expect(document.querySelector(TRIGGER_SELECTOR)?.textContent).toBe('2026.12.18')
        expect(document.querySelector(TRIGGER_SELECTOR)?.getAttribute('aria-label')).toBe('시작 날짜, 2026.12.18')
        expect(document.querySelector<HTMLInputElement>(HIDDEN_INPUT_SELECTOR)?.name).toBe('startDate')
        expect(document.querySelector<HTMLInputElement>(HIDDEN_INPUT_SELECTOR)?.value).toBe('2026-12-18')
        await scene.unmount()
    })

    test('값이 없거나 유효하지 않으면 폼 값은 빈 문자열이고 선택 전 문구를 보인다', async () => {
        const { DatePicker } = await import('../components/date-picker')
        const scene = await mountScene(
            <>
                <DatePicker name='empty' />
                <DatePicker name='invalid' value={new Date(Number.NaN)} />
            </>,
        )

        expect(Array.from(document.querySelectorAll<HTMLInputElement>(HIDDEN_INPUT_SELECTOR)).map(({ value }) => value)).toEqual(['', ''])
        expect(Array.from(document.querySelectorAll(TRIGGER_SELECTOR)).map(({ textContent }) => textContent)).toEqual(['날짜 선택', '날짜 선택'])
        await scene.unmount()
    })

    test('disabled 이면 폼에 값을 보내지 않는다', async () => {
        const { node } = await createPicker({ initialDate: INITIAL_DATE, name: 'startDate', disabled: true })
        const scene = await mountScene(node)

        expect(document.querySelector<HTMLInputElement>(HIDDEN_INPUT_SELECTOR)?.disabled).toBe(true)
        await scene.unmount()
    })

    test('aria-invalid, aria-describedby, ref 는 트리거에 붙는다', async () => {
        const triggerRef = createRef<HTMLButtonElement>()
        const { node } = await createPicker({ ref: triggerRef, 'aria-invalid': true, 'aria-describedby': 'start-error' })
        const scene = await mountScene(node)

        expect(triggerRef.current?.getAttribute('data-slot')).toBe('date-picker')
        expect(triggerRef.current?.getAttribute('aria-invalid')).toBe('true')
        expect(triggerRef.current?.getAttribute('aria-describedby')).toBe('start-error')
        await scene.unmount()
    })
})

describe('DatePicker 를 열 때', () => {
    test('고른 날에 초점을 두고 창과 입력 줄에 이름을 준다', async () => {
        const { unmount } = await openPicker({ initialDate: INITIAL_DATE, ariaLabel: '시작 날짜' })
        const input = document.querySelector<HTMLInputElement>(INPUT_SELECTOR)

        expect(readFocusedLabel()).toBe('2026년 12월 18일')
        expect(document.querySelector(CONTENT_SELECTOR)?.getAttribute('aria-label')).toBe('시작 날짜')
        expect(input?.value).toBe('2026.12.18')
        expect(['type', 'inputmode', 'autocomplete', 'enterkeyhint', 'placeholder', 'aria-label'].map((name) => input?.getAttribute(name))).toEqual([
            'text',
            'numeric',
            'off',
            'done',
            'YYYY.MM.DD',
            '날짜 직접 입력',
        ])
        await unmount()
    })

    test('값이 없으면 defaultMonth 의 달을 열고 창 이름은 선택 전 문구다', async () => {
        const { unmount } = await openPicker({ defaultMonth: new Date(2027, 2, 14) })

        expect(readHeading()).toBe('2027.03')
        expect(readFocusedLabel()).toBe('2027년 3월 1일')
        expect(document.querySelector(CONTENT_SELECTOR)?.getAttribute('aria-label')).toBe('날짜 선택')
        await unmount()
    })

    test('hasTodayMark 를 켜고 값이 없으면 오늘에 초점을 둔다', async () => {
        const { unmount } = await openPicker({ hasTodayMark: true })

        expect(readFocusedLabel()).toBe('2026년 12월 25일')
        await unmount()
    })
})

describe('DatePicker 입력 줄에 적는 동안', () => {
    test('월과 일이 두 자리인 날짜는 바로 한 번 확정하고 달력을 그 달로 옮긴다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE })

        await moveFocus(INPUT_SELECTOR)
        await typeText(INPUT_SELECTOR, '20270314')
        expect(changes).toEqual(['2027-03-14'])
        expect(readHeading()).toBe('2027.03')
        expect(readPicker()).toEqual({ isOpen: true, trigger: '2027.03.14', typed: '20270314', error: null })

        await pressKey(INPUT_SELECTOR, 'Enter')
        await waitForTimers()
        expect(changes).toEqual(['2027-03-14'])
        expect(readPicker().isOpen).toBe(false)
        expect(document.activeElement?.getAttribute('data-slot')).toBe('date-picker')
        await unmount()
    })

    test('지금 값과 같은 날짜는 보내지 않지만 넘겨 본 달에서 그 달로 돌아온다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE })

        await click(NEXT_MONTH_SELECTOR)
        expect(readHeading()).toBe('2027.01')

        await typeText(INPUT_SELECTOR, '2026-12-18')
        expect(changes).toEqual([])
        expect(readHeading()).toBe('2026.12')
        await unmount()
    })

    test('사용처가 값을 바꾸지 않아도 한 번 확정한 날짜를 두 번 보내지 않는다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE, isValueKept: true })

        await moveFocus(INPUT_SELECTOR)
        await typeText(INPUT_SELECTOR, '2026.12.24')
        await typeText(INPUT_SELECTOR, '2026.12.24.')
        await pressKey(INPUT_SELECTOR, 'Enter')

        expect(changes).toEqual(['2026-12-24'])
        await unmount()
    })

    test('적은 뒤 달력에서 다른 날을 고르고, 다시 열어 처음 날짜를 적으면 확정한다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE })

        await typeText(INPUT_SELECTOR, '20261224')
        await click(CHRISTMAS_SELECTOR)
        await waitForTimers()
        await click(TRIGGER_SELECTOR)
        await typeText(INPUT_SELECTOR, '20261224')

        expect(changes).toEqual(['2026-12-24', '2026-12-25', '2026-12-24'])
        await unmount()
    })

    test('한 자리 월이나 일은 기다리고 덜 적은 글자는 오류로 보지 않는다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE })

        for (const typed of ['2027.1.2', '2027.13.4', '2027.1.25', '2027.0', '2027', '날짜', '']) {
            await typeText(INPUT_SELECTOR, typed)
            expect(readPicker()).toEqual({ isOpen: true, trigger: '2026.12.18', typed, error: null })
        }

        expect(changes).toEqual([])
        await unmount()
    })

    test('없는 날짜와 고를 수 없는 날짜는 바로 오류를 보이고 고치면 지운다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE, isDateDisabled: isEvenDate })
        const input = document.querySelector(INPUT_SELECTOR)

        await typeText(INPUT_SELECTOR, '2026.02.30')
        expect(readPicker().error).toBe(INVALID_MESSAGE)
        expect(input?.getAttribute('aria-invalid')).toBe('true')
        expect(document.getElementById(input?.getAttribute('aria-describedby') ?? '')?.textContent).toBe(INVALID_MESSAGE)

        await typeText(INPUT_SELECTOR, '2026.12.24')
        expect(readPicker().error).toBe(UNAVAILABLE_MESSAGE)

        await typeText(INPUT_SELECTOR, '2026.12.2')
        expect(readPicker().error).toBeNull()
        expect(input?.hasAttribute('aria-invalid')).toBe(false)
        expect(input?.hasAttribute('aria-describedby')).toBe(false)
        expect(changes).toEqual([])
        await unmount()
    })
})

describe('DatePicker 입력 줄을 확정할 때', () => {
    test('Enter 는 한 자리 표기를 확정하고 닫으며 폼 제출을 막는다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE })

        await typeText(INPUT_SELECTOR, '2027.1.2')
        expect(await pressKey(INPUT_SELECTOR, 'Enter')).toBe(true)

        expect(changes).toEqual(['2027-01-02'])
        expect(readPicker()).toMatchObject({ isOpen: false, trigger: '2027.01.02' })
        await unmount()
    })

    test('적지 않고 누른 Enter 는 값을 두고 닫는다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE, isClearable: true })

        await pressKey(INPUT_SELECTOR, 'Enter')

        expect(changes).toEqual([])
        expect(readPicker()).toMatchObject({ isOpen: false, trigger: '2026.12.18' })
        await unmount()
    })

    test('조합 중인 Enter 와 조합을 끝내는 Enter 는 무시한다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE })

        await typeText(INPUT_SELECTOR, '2027년 1월 2일')
        expect(await pressKey(INPUT_SELECTOR, 'Enter', { isComposing: true })).toBe(false)
        expect(await pressKey(INPUT_SELECTOR, 'Enter', { keyCode: COMPOSITION_KEY_CODE })).toBe(false)

        expect(changes).toEqual([])
        expect(readPicker().isOpen).toBe(true)
        await unmount()
    })

    test('Enter 는 덜 적었거나 고를 수 없는 글자에 오류를 보이고 열어 둔다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE, isDateDisabled: isEvenDate })

        await typeText(INPUT_SELECTOR, '2027.1')
        await pressKey(INPUT_SELECTOR, 'Enter')
        expect(readPicker()).toEqual({ isOpen: true, trigger: '2026.12.18', typed: '2027.1', error: INVALID_MESSAGE })

        await typeText(INPUT_SELECTOR, '2027.1.2')
        expect(readPicker().error).toBeNull()

        await pressKey(INPUT_SELECTOR, 'Enter')
        expect(readPicker()).toEqual({ isOpen: true, trigger: '2026.12.18', typed: '2027.1.2', error: UNAVAILABLE_MESSAGE })
        expect(changes).toEqual([])
        await unmount()
    })

    test('칸을 벗어나면 한 자리 표기를 한 번 확정하고 표기를 정리한다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE })

        await moveFocus(INPUT_SELECTOR)
        await typeText(INPUT_SELECTOR, '2027-1-2')
        await moveFocus(PREVIOUS_MONTH_SELECTOR)

        expect(changes).toEqual(['2027-01-02'])
        expect(readPicker()).toEqual({ isOpen: true, trigger: '2027.01.02', typed: '2027.01.02', error: null })
        expect(readFocusedLabel()).toBe('이전 달')
        await unmount()
    })

    test('칸을 벗어날 때 읽지 못한 글자는 오류와 함께 남는다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE })

        await moveFocus(INPUT_SELECTOR)
        await typeText(INPUT_SELECTOR, '26.12.25')
        await moveFocus(PREVIOUS_MONTH_SELECTOR)

        expect(changes).toEqual([])
        expect(readPicker()).toEqual({ isOpen: true, trigger: '2026.12.18', typed: '26.12.25', error: INVALID_MESSAGE })
        await unmount()
    })

    test('한 자리로 적고 Shift+Tab 을 누르면 한 번 확정하고 적은 날에 초점을 둔다', async () => {
        for (const { typed, dateKey, dayName } of [
            { typed: '2027.3.5', dateKey: '2027-03-05', dayName: '2027년 3월 5일' },
            { typed: '2026.12.5', dateKey: '2026-12-05', dayName: '2026년 12월 5일' },
        ]) {
            const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE })

            await moveFocus(INPUT_SELECTOR)
            await typeText(INPUT_SELECTOR, typed)
            await pressKey(INPUT_SELECTOR, 'Tab', { shiftKey: true })

            expect(readFocusedLabel()).toBe(dayName)
            expect(changes).toEqual([dateKey])
            expect(readPicker()).toMatchObject({ isOpen: true, error: null })
            await unmount()
        }
    })

    test('Tab 으로 확정하면 넘겨 본 달에서 적은 달로 돌아오고, 적지 않은 Tab 은 넘겨 본 달을 그대로 둔다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE })

        await click(NEXT_MONTH_SELECTOR)
        await moveFocus(INPUT_SELECTOR)
        await pressKey(INPUT_SELECTOR, 'Tab')
        expect(readHeading()).toBe('2027.01')

        await typeText(INPUT_SELECTOR, '2026.12.5')
        await pressKey(INPUT_SELECTOR, 'Tab')
        expect(readHeading()).toBe('2026.12')
        expect(changes).toEqual(['2026-12-05'])
        await unmount()
    })

    test('읽지 못한 글자에서 누른 Tab 은 글자와 넘겨 본 달을 두고 오류를 보인다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE })

        await click(NEXT_MONTH_SELECTOR)
        await moveFocus(INPUT_SELECTOR)
        await typeText(INPUT_SELECTOR, '2027.1')
        await pressKey(INPUT_SELECTOR, 'Tab', { shiftKey: true })

        expect(readPicker()).toEqual({ isOpen: true, trigger: '2026.12.18', typed: '2027.1', error: INVALID_MESSAGE })
        expect(readHeading()).toBe('2027.01')
        expect(readFocusedLabel()).toBe('2027년 1월 1일')
        expect(changes).toEqual([])
        await unmount()
    })

    test('조합 중인 Tab 과 브라우저 탭을 바꾸는 Ctrl+Tab 은 확정하지 않는다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE })

        await moveFocus(INPUT_SELECTOR)
        await typeText(INPUT_SELECTOR, '2027.1.2')
        await pressKey(INPUT_SELECTOR, 'Tab', { isComposing: true })
        await pressKey(INPUT_SELECTOR, 'Tab', { ctrlKey: true })

        expect(changes).toEqual([])
        expect(readPicker()).toEqual({ isOpen: true, trigger: '2026.12.18', typed: '2027.1.2', error: null })
        await unmount()
    })

    test('다른 창이나 탭으로 옮기면 확정하지 않고 적던 글자를 그대로 둔다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE, isClearable: true })
        await moveFocus(INPUT_SELECTOR)

        for (const typed of ['2026.12.2', '2026.12.', '']) {
            await typeText(INPUT_SELECTOR, typed)
            await blurWindow(INPUT_SELECTOR)
            expect(readPicker()).toEqual({ isOpen: true, trigger: '2026.12.18', typed, error: null })
        }

        expect(changes).toEqual([])
        await typeText(INPUT_SELECTOR, '2026.12.2')
        await moveFocus(PREVIOUS_MONTH_SELECTOR)
        expect(changes).toEqual(['2026-12-02'])
        await unmount()
    })

    test('빈칸은 onClear 가 있으면 비우고 없으면 이전 값으로 돌아간다', async () => {
        const clearable = await openPicker({ initialDate: INITIAL_DATE, isClearable: true })
        await moveFocus(INPUT_SELECTOR)
        await typeText(INPUT_SELECTOR, ' ')
        expect(clearable.changes).toEqual([])
        await moveFocus(PREVIOUS_MONTH_SELECTOR)
        await moveFocus(INPUT_SELECTOR)
        await pressKey(INPUT_SELECTOR, 'Enter')
        expect(clearable.changes).toEqual([CLEARED])
        expect(readPicker()).toMatchObject({ isOpen: false, trigger: '날짜 선택' })
        await clearable.unmount()

        const required = await openPicker({ initialDate: INITIAL_DATE })
        await moveFocus(INPUT_SELECTOR)
        await typeText(INPUT_SELECTOR, '')
        await moveFocus(PREVIOUS_MONTH_SELECTOR)
        expect(readPicker()).toEqual({ isOpen: true, trigger: '2026.12.18', typed: '2026.12.18', error: null })
        expect(required.changes).toEqual([])
        await required.unmount()
    })
})

describe('DatePicker 를 닫을 때', () => {
    test('Escape 는 확정하지 않은 글자를 버린다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE })

        await moveFocus(INPUT_SELECTOR)
        await typeText(INPUT_SELECTOR, '2027.1.2')
        await pressKey(INPUT_SELECTOR, 'Escape')
        await waitForTimers()

        expect(changes).toEqual([])
        expect(readPicker()).toMatchObject({ isOpen: false, trigger: '2026.12.18' })
        await unmount()
    })

    test('조합 중인 Escape 는 닫지 않고 적던 글자를 남긴다', async () => {
        const { unmount } = await openPicker({ initialDate: INITIAL_DATE })

        await moveFocus(INPUT_SELECTOR)
        await typeText(INPUT_SELECTOR, '２０２７．０')

        for (const init of [{ isComposing: true }, { keyCode: COMPOSITION_KEY_CODE }]) {
            await pressKey(INPUT_SELECTOR, 'Escape', init)
            expect(readPicker()).toMatchObject({ isOpen: true, typed: '２０２７．０' })
        }

        await pressKey(INPUT_SELECTOR, 'Escape')
        expect(readPicker().isOpen).toBe(false)
        await unmount()
    })

    test('Escape 는 이미 확정한 값을 되돌리지 않는다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE })

        await typeText(INPUT_SELECTOR, '2027.01.02')
        await pressKey(INPUT_SELECTOR, 'Escape')

        expect(changes).toEqual(['2027-01-02'])
        expect(readPicker()).toMatchObject({ isOpen: false, trigger: '2027.01.02' })
        await unmount()
    })

    test('바깥을 누르면 한 자리 표기를 한 번 확정한다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE })

        await typeText(INPUT_SELECTOR, '2027.1.2')
        await pressOutside()

        expect(changes).toEqual(['2027-01-02'])
        expect(readPicker().isOpen).toBe(false)
        await unmount()
    })

    test('바깥으로 초점이 옮겨지며 닫혀도 두 번 보내지 않는다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE, isClearable: true })

        await moveFocus(INPUT_SELECTOR)
        await typeText(INPUT_SELECTOR, '2027.1.2')
        await moveFocus('[data-slot="outside"]')
        await waitForTimers()

        expect(changes).toEqual(['2027-01-02'])
        expect(readPicker().isOpen).toBe(false)
        await unmount()
    })

    test('트리거로 닫으면 읽지 못한 글자를 버리고 다시 열면 지금 값을 보인다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE })

        await typeText(INPUT_SELECTOR, '2027.02.30')
        await click(TRIGGER_SELECTOR)
        expect(readPicker()).toMatchObject({ isOpen: false, trigger: '2026.12.18' })

        await waitForTimers()
        await click(TRIGGER_SELECTOR)
        expect(readPicker()).toEqual({ isOpen: true, trigger: '2026.12.18', typed: '2026.12.18', error: null })
        expect(changes).toEqual([])
        await unmount()
    })
})

describe('DatePicker 입력 중에 달력을 누를 때', () => {
    test('누르는 동안 초점과 오류 줄을 그대로 두고 누른 날만 보낸다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE })

        await moveFocus(INPUT_SELECTOR)
        await typeText(INPUT_SELECTOR, '2027.1.2')
        expect(await pressMouse(CHRISTMAS_SELECTOR)).toBe(true)
        expect(readPicker()).toEqual({ isOpen: true, trigger: '2026.12.18', typed: '2027.1.2', error: null })
        expect(readFocusedLabel()).toBe('날짜 직접 입력')

        await click(CHRISTMAS_SELECTOR)
        await waitForTimers()
        expect(changes).toEqual(['2026-12-25'])
        expect(readPicker().isOpen).toBe(false)
        await unmount()
    })

    test('달을 넘겨도 적던 글자와 오류 줄을 그대로 둔다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE })

        await typeText(INPUT_SELECTOR, '2027.02.30')

        for (const heading of ['2027.01', '2027.02']) {
            await pressMouse(NEXT_MONTH_SELECTOR)
            await click(NEXT_MONTH_SELECTOR)
            expect(readHeading()).toBe(heading)
            expect(readPicker()).toEqual({ isOpen: true, trigger: '2026.12.18', typed: '2027.02.30', error: INVALID_MESSAGE })
        }

        expect(changes).toEqual([])
        await unmount()
    })

    test('적던 글자가 없으면 초점 이동을 막지 않는다', async () => {
        const { unmount } = await openPicker({ initialDate: INITIAL_DATE })

        expect(await pressMouse(NEXT_MONTH_SELECTOR)).toBe(false)
        await unmount()
    })

    test('고를 수 없는 날을 누르면 열어 두고 적던 글자를 남긴다', async () => {
        const { changes, unmount } = await openPicker({ initialDate: INITIAL_DATE, isDateDisabled: (date) => date.getDate() === 25 })

        await typeText(INPUT_SELECTOR, '2027.1')
        await click(CHRISTMAS_SELECTOR)

        expect(changes).toEqual([])
        expect(readPicker()).toMatchObject({ isOpen: true, typed: '2027.1' })
        await unmount()
    })
})

describe('DatePicker 입력 줄의 문구', () => {
    const readTexts = () => [
        document.querySelector(TRIGGER_SELECTOR)?.textContent ?? '',
        document.querySelector(INPUT_SELECTOR)?.getAttribute('aria-label') ?? '',
        document.querySelector(ERROR_SELECTOR)?.textContent ?? '',
    ]

    test('LocaleProvider 의 문구를 따르고 형식 자리를 채운다', async () => {
        const { node } = await createPicker({ isDateDisabled: isEvenDate })
        const scene = await mountScene(withEnglishLabels(node))
        await click(TRIGGER_SELECTOR)

        await typeText(INPUT_SELECTOR, '2026.02.30')
        const invalidTexts = readTexts()
        await typeText(INPUT_SELECTOR, '2026.12.24')
        const unavailableTexts = readTexts()

        expect(invalidTexts).toEqual([
            ENGLISH_LABELS.datePicker.placeholder,
            ENGLISH_LABELS.datePicker.dateInput,
            'Enter a valid date in the YYYY.MM.DD format.',
        ])
        expect(unavailableTexts.at(-1)).toBe(ENGLISH_LABELS.datePicker.unavailableDateMessage)
        expect(findHangulLabels([...invalidTexts, ...unavailableTexts])).toEqual([])
        await scene.unmount()
    })

    test('placeholder 는 labels 보다, labels 는 LocaleProvider 보다 강하다', async () => {
        const { node } = await createPicker({
            placeholder: 'Any day',
            labels: { placeholder: 'From labels', dateInput: 'Start date', invalidDateMessage: 'Not a date' },
        })
        const scene = await mountScene(withEnglishLabels(node))
        await click(TRIGGER_SELECTOR)
        await typeText(INPUT_SELECTOR, '2026.02.30')

        expect(readTexts()).toEqual(['Any day', 'Start date', 'Not a date'])
        await scene.unmount()
    })

    test('오류 문구를 비워도 입력 줄은 오류로 표시한다', async () => {
        const { unmount } = await openPicker({ labels: { invalidDateMessage: '' } })

        await typeText(INPUT_SELECTOR, '2026.02.30')

        expect(document.querySelector(INPUT_SELECTOR)?.getAttribute('aria-invalid')).toBe('true')
        expect(document.querySelector(INPUT_SELECTOR)?.hasAttribute('aria-describedby')).toBe(false)
        expect(readPicker().error).toBeNull()
        await unmount()
    })
})
