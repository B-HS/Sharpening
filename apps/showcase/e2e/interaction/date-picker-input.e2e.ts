import { expect, test, type Locator, type Page } from '@playwright/test'
import { COMPONENT_DOC_SLOT, findComponentDocPage, recordPageProblems } from '../support/component-docs'
import { SLOT, VIEWPORT } from '../support/constants'
import { readOverflowingDescendants, readRect } from '../support/geometry'
import { VIRTUAL_SCROLL_SLOT } from '../support/interaction'
import { gotoStable, waitForLayoutFrames } from '../support/navigation'
import { closeOverlayWithEscape, expectInsideViewport, openOverlay, readViewportFit } from '../support/overlay'
import { applyViewport } from '../support/viewport'

const FIXED_NOW = new Date('2026-12-25T10:00:00+09:00')
const FIELD_NAME = '정기 점검일'
const INPUT_NAME = '날짜 직접 입력'
const PLACEHOLDER = '날짜 선택'
const INITIAL_TEXT = '2026.12.21'
const INITIAL_DAY_NAME = '2026년 12월 21일'
const TODAY_NAME = '2026년 12월 25일'
const SUNDAY_NAME = '2026년 12월 20일'
const NEXT_WEEKDAY_NAME = '2026년 12월 22일'
const LAST_WEEK_DAY_NAME = '2026년 12월 28일'
const PRESSED_DAY_NAME = '2026년 12월 24일'
const PRESSED_DAY_TEXT = '2026.12.24'
const TYPED_DIGITS = '20270315'
const TYPED_TEXT = '2027.03.15'
const TYPED_GRID_NAME = '2027년 3월 달력'
const UNFINISHED_TEXT = '2027.1'
const UNAVAILABLE_MESSAGE = '고를 수 없는 날짜입니다.'
const INVALID_MESSAGE = 'YYYY.MM.DD 형식의 올바른 날짜를 입력하세요.'
const REJECTED_DATES = [
    { typed: '2027.03.14', message: UNAVAILABLE_MESSAGE },
    { typed: '2027.02.30', message: INVALID_MESSAGE },
] as const
const DIMMED_OPACITY = '0.4'
const FULLY_VISIBLE = { ratio: 1 } as const
const SHORT_SCREENS = [
    { viewport: { id: 'mobile-375x553', width: 375, height: 553 }, spaceBelowTriggerPx: 250, side: 'top' },
    { viewport: { id: 'mobile-390x664', width: 390, height: 664 }, spaceBelowTriggerPx: 280, side: 'bottom' },
] as const
const ZOOMED_SCREEN = { viewport: { id: 'zoomed-720x400', width: 720, height: 400 }, spaceBelowTriggerPx: 200 } as const

const leaveSpaceBelow = async (target: Locator, spacePx: number) => {
    await target.evaluate(
        (element, space) => window.scrollBy({ top: element.getBoundingClientRect().bottom + space - window.innerHeight, behavior: 'instant' }),
        spacePx,
    )
    const spaceBelow = await target.evaluate((element) => window.innerHeight - element.getBoundingClientRect().bottom)
    expect(Math.round(spaceBelow)).toBe(spacePx)
}

const openDateInput = async (page: Page, spaceBelowTriggerPx?: number) => {
    await page.clock.setFixedTime(FIXED_NOW)
    await gotoStable(page, findComponentDocPage('date-picker').path)
    const trigger = page.locator(COMPONENT_DOC_SLOT.STAGE).locator(`${SLOT.DATE_PICKER}[aria-label^="${FIELD_NAME}, "]`)
    await expect(trigger).toHaveAccessibleName(`${FIELD_NAME}, ${INITIAL_TEXT}`)
    const popover = page.getByRole('dialog', { name: FIELD_NAME, exact: true })

    if (spaceBelowTriggerPx !== undefined) {
        await leaveSpaceBelow(trigger, spaceBelowTriggerPx)
    }

    await openOverlay(page, { trigger, overlay: popover })

    return {
        trigger,
        popover,
        input: popover.getByRole('textbox', { name: INPUT_NAME, exact: true }),
        error: popover.getByRole('alert'),
        findDay: (name: string) => popover.getByRole('gridcell', { name, exact: true }),
    }
}

test.describe(`DatePicker 날짜 직접 입력 ${VIEWPORT.DESKTOP.id}`, () => {
    applyViewport(VIEWPORT.DESKTOP)

    test('고른 날에서 Tab 한 번으로 입력 줄에 가고, 숫자 8자리를 적으면 바로 확정되고, Enter 로 닫는다', async ({ page }) => {
        const problems = recordPageProblems(page)
        const { trigger, popover, input, findDay } = await openDateInput(page)
        await expect(findDay(INITIAL_DAY_NAME)).toBeFocused()

        await page.keyboard.press('Tab')
        await expect(input).toBeFocused()
        await expect(input).toHaveValue(INITIAL_TEXT)

        await page.keyboard.type(TYPED_DIGITS)
        await expect(trigger).toHaveAccessibleName(`${FIELD_NAME}, ${TYPED_TEXT}`)
        await expect(popover.getByRole('grid')).toHaveAccessibleName(TYPED_GRID_NAME)
        await expect(input).toBeFocused()

        await page.keyboard.press('Enter')
        await expect(popover).toBeHidden()
        await expect(trigger).toBeFocused()
        await expect(trigger).toHaveText(TYPED_TEXT)
        expect(problems).toEqual([])
    })

    test('오늘 하나만 표시하고, 고를 수 없는 날은 방향키가 지나가지만 Enter 와 누르기로 골라지지 않는다', async ({ page }) => {
        const { trigger, popover, findDay } = await openDateInput(page)
        const currentDay = popover.locator('[aria-current="date"]')
        await expect(currentDay).toHaveCount(1)
        await expect(currentDay).toHaveAccessibleName(TODAY_NAME)

        const sunday = findDay(SUNDAY_NAME)
        await page.keyboard.press('ArrowLeft')
        await expect(sunday).toBeFocused()
        await expect(sunday).toHaveAttribute('aria-disabled', 'true')
        await expect(sunday.locator('span')).toHaveCSS('opacity', DIMMED_OPACITY)

        await page.keyboard.press('Enter')
        await sunday.click({ force: true })
        await waitForLayoutFrames(page)
        await expect(popover).toHaveAttribute('data-state', 'open')
        await expect(trigger).toHaveText(INITIAL_TEXT)

        await page.keyboard.press('ArrowRight')
        await page.keyboard.press('ArrowRight')
        await expect(findDay(NEXT_WEEKDAY_NAME)).toBeFocused()
        await page.keyboard.press('Enter')
        await expect(popover).toBeHidden()
        await expect(trigger).toHaveText('2026.12.22')
    })

    test('덜 적은 글자를 둔 채 달력의 날을 눌러도 누르는 동안 칸이 움직이지 않고 누른 날이 골라진다', async ({ page }) => {
        const { trigger, popover, input, error, findDay } = await openDateInput(page)
        await input.fill(UNFINISHED_TEXT)
        await expect(error).toHaveCount(0)

        const day = findDay(PRESSED_DAY_NAME)
        const restRect = await readRect(day)
        await page.mouse.move(restRect.left + restRect.width / 2, restRect.top + restRect.height / 2)
        await page.mouse.down()
        await waitForLayoutFrames(page)
        expect(await readRect(day)).toEqual(restRect)
        await expect(error).toHaveCount(0)
        await page.mouse.up()

        await expect(popover).toBeHidden()
        await expect(trigger).toHaveText(PRESSED_DAY_TEXT)
    })

    test('입력 줄을 비우고 Enter 를 누르면 선택을 지운다', async ({ page }) => {
        const { trigger, popover, input } = await openDateInput(page)
        await input.fill('')
        await input.press('Enter')

        await expect(popover).toBeHidden()
        await expect(trigger).toHaveAccessibleName(`${FIELD_NAME}, ${PLACEHOLDER}`)
        await expect(trigger).toBeFocused()
    })
})

for (const viewport of [VIEWPORT.MOBILE, VIEWPORT.DESKTOP]) {
    test.describe(`DatePicker 날짜 입력 오류 ${viewport.id}`, () => {
        applyViewport(viewport)

        test('고를 수 없는 날짜와 없는 날짜는 오류로 알리고 이전 값을 지키며 문구가 넘치지 않는다', async ({ page }) => {
            const { trigger, popover, input, error } = await openDateInput(page)

            for (const { typed, message } of REJECTED_DATES) {
                await input.fill(typed)
                await expect(error).toHaveText(message)
                await expect(input).toHaveAttribute('aria-invalid', 'true')
                await expect(input).toHaveAccessibleDescription(message)
                expect(await readOverflowingDescendants(popover)).toEqual([])
                await expectInsideViewport(popover)
                await expect(trigger).toHaveText(INITIAL_TEXT)
            }

            await closeOverlayWithEscape(page, { overlay: popover, focusTarget: trigger })
            await expect(trigger).toHaveText(INITIAL_TEXT)
        })
    })
}

for (const { viewport, spaceBelowTriggerPx, side } of SHORT_SCREENS) {
    test.describe(`DatePicker 날짜 입력 낮은 화면 ${viewport.id}`, () => {
        applyViewport(viewport)

        test('오류 줄이 생겨 다 들어가지 않아도 뒤집히지 않고 입력 줄이 화면 안에 남는다', async ({ page }) => {
            const { popover, input, error } = await openDateInput(page, spaceBelowTriggerPx)
            await expect(popover).toHaveAttribute('data-side', side)
            await expectInsideViewport(popover)
            await expectInsideViewport(input)

            await input.fill(UNFINISHED_TEXT)
            await input.press('Enter')
            await expect(error).toHaveText(INVALID_MESSAGE)
            await waitForLayoutFrames(page)
            expect((await readViewportFit(popover.locator(VIRTUAL_SCROLL_SLOT.VIEWPORT))).contentOverflow.vertical).toBeGreaterThan(0)
            await expect(popover).toHaveAttribute('data-side', side)
            await expectInsideViewport(popover)
            await expectInsideViewport(input)
        })
    })
}

test.describe(`DatePicker 날짜 입력 확대한 화면 ${ZOOMED_SCREEN.viewport.id}`, () => {
    applyViewport(ZOOMED_SCREEN.viewport)

    test('달력과 입력 줄을 Tab 으로 오가면 포커스를 받은 칸이 스크롤에 가려지지 않고, Enter 로 알린 오류도 보인다', async ({ page }) => {
        const { input, error, findDay } = await openDateInput(page, ZOOMED_SCREEN.spaceBelowTriggerPx)
        const lastWeekDay = findDay(LAST_WEEK_DAY_NAME)
        await expect(input).toBeInViewport(FULLY_VISIBLE)

        await page.keyboard.press('ArrowDown')
        await expect(lastWeekDay).toBeFocused()
        await page.keyboard.press('Tab')
        await expect(input).toBeFocused()
        await expect(input).toBeInViewport(FULLY_VISIBLE)

        await page.keyboard.type(UNFINISHED_TEXT)
        await page.keyboard.press('Shift+Tab')
        await expect(error).toHaveText(INVALID_MESSAGE)
        await expect(lastWeekDay).toBeFocused()
        await expect(lastWeekDay).toBeInViewport(FULLY_VISIBLE)

        await page.keyboard.press('Tab')
        await page.keyboard.press('Enter')
        await expect(input).toBeFocused()
        await expect(input).toBeInViewport(FULLY_VISIBLE)
        await expect(error).toBeInViewport(FULLY_VISIBLE)
    })
})
