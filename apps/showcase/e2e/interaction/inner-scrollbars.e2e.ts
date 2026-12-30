import { expect, test, type Locator, type Page } from '@playwright/test'
import { COMPONENT_DOC_SLOT, findComponentDocPage, recordPageProblems } from '../support/component-docs'
import { SLOT, VIEWPORT } from '../support/constants'
import { readRect } from '../support/geometry'
import { VIRTUAL_SCROLL_SLOT } from '../support/interaction'
import { gotoStable, waitForLayoutFrames } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const TRACK_Y_SELECTOR = '[data-slot="virtual-scroll-track-y"]'
const THUMB_Y_SELECTOR = '[data-slot="virtual-scroll-thumb-y"]'
const TEXTAREA_SCROLLBAR_SELECTOR = '[data-slot="textarea-scrollbar"]'
const POPOVER_CONTENT_SELECTOR = '[data-slot="popover-content"]'
const LONG_TEXT = Array.from({ length: 30 }, (_, index) => `${index + 1}번째 줄`).join('\n')
const SHORT_TEXT = '한 줄'
const TEXTAREA_NAME = '리뷰 코멘트'
const COMBOBOX_NAME = '배포할 서비스'
const LOW_LIST_HEIGHT = '84px'
const THUMB_DRAG_PX = 16
const DRAG_STEP_COUNT = 4
const EDGE_INSET_PX = 6
const LOW_VIEWPORT = { width: 720, height: 240 } as const

const locateStage = (page: Page) => page.locator(COMPONENT_DOC_SLOT.STAGE)

const readScrollTop = (locator: Locator) => locator.evaluate((element) => element.scrollTop)

const dragThumbDown = async (page: Page, thumb: Locator) => {
    const { left, top, width, height } = await readRect(thumb)
    const x = left + width / 2
    const y = top + height / 2

    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x, y + THUMB_DRAG_PX, { steps: DRAG_STEP_COUNT })
    await page.mouse.up()
}

const lowerList = async (page: Page, scope: Locator) => {
    const viewport = scope.locator(VIRTUAL_SCROLL_SLOT.VIEWPORT)
    await viewport.evaluate((element: HTMLElement, height) => element.style.setProperty('max-height', height), LOW_LIST_HEIGHT)
    await waitForLayoutFrames(page)

    return { viewport, track: scope.locator(TRACK_Y_SELECTOR), thumb: scope.locator(THUMB_Y_SELECTOR) }
}

test.describe('컴포넌트 안쪽 세로 가상 스크롤', () => {
    applyViewport(VIEWPORT.DESKTOP)

    test('Textarea 는 글이 넘칠 때만 호버에서 막대를 보이고, 끌면 글이 움직인다', async ({ page }) => {
        const problems = recordPageProblems(page)
        await gotoStable(page, findComponentDocPage('textarea').path)
        const textarea = locateStage(page).getByRole('textbox', { name: TEXTAREA_NAME, exact: true })
        const scrollbar = textarea.locator(`xpath=preceding-sibling::*[1][@data-slot="textarea-scrollbar"]`)
        const track = scrollbar.locator(TRACK_Y_SELECTOR)
        await expect(textarea).toHaveCSS('scrollbar-width', 'none')

        await textarea.fill(SHORT_TEXT)
        await textarea.hover()
        await expect(track).toHaveAttribute('data-scrollable', 'false')
        await expect(track).toHaveCSS('opacity', '0')

        await textarea.fill(LONG_TEXT)
        await expect(track).toHaveAttribute('data-scrollable', 'true')
        await expect(track).toHaveCSS('opacity', '1')
        expect(await readRect(scrollbar)).toEqual(await readRect(textarea))

        await textarea.evaluate((element) => element.scrollTo({ top: 0, behavior: 'instant' }))
        await waitForLayoutFrames(page)
        await dragThumbDown(page, scrollbar.locator(THUMB_Y_SELECTOR))
        expect(await readScrollTop(textarea)).toBeGreaterThan(0)
        expect(problems).toEqual([])
    })

    test('Textarea 막대는 접근성 트리와 Tab 순서에 들어가지 않는다', async ({ page }) => {
        await gotoStable(page, findComponentDocPage('textarea').path)
        const scrollbar = locateStage(page).locator(TEXTAREA_SCROLLBAR_SELECTOR).first()

        await expect(scrollbar).toHaveAttribute('aria-hidden', 'true')
        await expect(scrollbar.locator('button, a[href], [tabindex]')).toHaveCount(0)
    })

    test('Command 목록은 가상 막대로 스크롤하고 막대 자리의 항목도 눌린다', async ({ page }) => {
        await gotoStable(page, findComponentDocPage('command').path)
        const command = locateStage(page).locator(SLOT.COMMAND).first()
        const { viewport, track, thumb } = await lowerList(page, command)
        const options = command.getByRole('option')

        await expect(viewport).toHaveCSS('scrollbar-width', 'none')
        await options.first().hover()
        await expect(track).toHaveCSS('opacity', '1')
        await dragThumbDown(page, thumb)
        expect(await readScrollTop(viewport)).toBeGreaterThan(0)

        await viewport.evaluate((element) => element.scrollTo({ top: 0, behavior: 'instant' }))
        await waitForLayoutFrames(page)
        await expect(track).toHaveAttribute('data-visible', 'true')
        const isListUnderEmptyTrack = await viewport.evaluate((element, inset) => {
            const { right, bottom } = element.getBoundingClientRect()

            return element.contains(document.elementFromPoint(right - inset, bottom - inset))
        }, EDGE_INSET_PX)
        expect(isListUnderEmptyTrack).toBe(true)
    })

    test('Combobox 는 방향키로 옮긴 항목을 보이는 자리에 두고, 마우스가 없으면 막대를 다시 숨긴다', async ({ page }) => {
        await gotoStable(page, findComponentDocPage('combobox').path)
        await locateStage(page).getByRole('combobox', { name: COMBOBOX_NAME, exact: true }).click()
        const popover = page.locator(POPOVER_CONTENT_SELECTOR)
        const { viewport, track } = await lowerList(page, popover)
        await expect(viewport).toHaveCSS('scrollbar-width', 'none')
        await page.mouse.move(0, 0)

        await page.keyboard.press('ArrowUp')
        await expect.poll(() => readScrollTop(viewport)).toBeGreaterThan(0)
        const lastOption = await readRect(popover.getByRole('option').last())
        const listRect = await readRect(viewport)
        expect(lastOption.top + lastOption.height).toBeLessThanOrEqual(listRect.top + listRect.height + 1)

        await expect(track).toHaveAttribute('data-visible', 'true')
        await page.keyboard.press('ArrowUp')
        await expect(track).toHaveAttribute('data-visible', 'false')
    })
})

test('낮은 화면의 DatePicker 는 팝오버 안에서 가상 막대로 스크롤한다', async ({ page }) => {
    await page.setViewportSize(LOW_VIEWPORT)
    await gotoStable(page, findComponentDocPage('date-picker').path)
    const trigger = locateStage(page).locator(`${SLOT.DATE_PICKER}[aria-label^="정기 점검일, "]`)
    await trigger.click()
    const popover = page.locator(POPOVER_CONTENT_SELECTOR)
    const viewport = popover.locator(VIRTUAL_SCROLL_SLOT.VIEWPORT)

    await expect(viewport).toHaveCSS('scrollbar-width', 'none')
    await popover.hover()
    await expect(popover.locator(TRACK_Y_SELECTOR)).toHaveCSS('opacity', '1')
    const popoverRect = await readRect(popover)
    expect(popoverRect.top).toBeGreaterThanOrEqual(0)
    expect(popoverRect.top + popoverRect.height).toBeLessThanOrEqual(LOW_VIEWPORT.height)
})
