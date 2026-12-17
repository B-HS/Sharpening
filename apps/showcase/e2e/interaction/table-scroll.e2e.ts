import { expect, test, type Locator, type Page } from '@playwright/test'
import { COMPONENT_DOC_SLOT, findComponentDocPage } from '../support/component-docs'
import { HEADER_HEIGHT_MOBILE_PX, VIEWPORT } from '../support/constants'
import { readRect } from '../support/geometry'
import { readHorizontalScroll, readWindowScroll, VIRTUAL_SCROLL_SLOT } from '../support/interaction'
import { gotoStable, waitForLayoutFrames } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const WIDE_TABLE_TEXT = '9f3a1c2'
const NARROW_TABLE_TEXT = '조건에 맞는 서비스가 없습니다.'
const TABLE_CONTAINER_SELECTOR = '[data-slot="table-container"]'
const TABLE_SELECTOR = '[data-slot="table"]'
const THUMB_X_SELECTOR = '[data-slot="virtual-scroll-thumb-x"]'
const LAST_ROW_CELL_SELECTOR = 'tbody tr:last-child td'
const FIRST_ROW_CELL_SELECTOR = 'tbody tr:first-child td'
const WHEEL_DELTA_PX = 120
const SELECTION_DRAG_PX = 80
const THUMB_DRAG_PX = 40
const DRAG_STEP_COUNT = 6
const HEADER_OVERLAP_PX = 8
const RTL_DIRECTION = 'rtl'

const { path: TABLE_DOC_PATH } = findComponentDocPage('table')

const locateTableContainer = (page: Page, text: string) =>
    page.locator(COMPONENT_DOC_SLOT.STAGE).locator(TABLE_CONTAINER_SELECTOR).filter({ hasText: text })

const locateScrollParts = (tableContainer: Locator) => ({
    viewport: tableContainer.locator(VIRTUAL_SCROLL_SLOT.VIEWPORT),
    track: tableContainer.locator(VIRTUAL_SCROLL_SLOT.TRACK_X),
    thumb: tableContainer.locator(THUMB_X_SELECTOR),
})

const readCenter = async (locator: Locator) => {
    const { left, top, width, height } = await readRect(locator)

    return { x: Math.round(left + width / 2), y: Math.round(top + height / 2) }
}

const isPointInside = (locator: Locator, point: { x: number; y: number }) =>
    locator.evaluate((element, { x, y }) => element.contains(document.elementFromPoint(x, y)), point)

const readLowestTextBottom = (cells: Locator) =>
    cells.evaluateAll((elements) =>
        Math.max(...elements.map((element) => element.getBoundingClientRect().bottom - Number.parseFloat(getComputedStyle(element).paddingBottom))),
    )

const dragThumb = async (page: Page, thumb: Locator, deltaX: number) => {
    const center = await readCenter(thumb)
    await page.mouse.move(center.x, center.y)
    await page.mouse.down()
    await page.mouse.move(center.x + deltaX, center.y, { steps: DRAG_STEP_COUNT })
    await page.mouse.up()
}

test.describe('Table 가로 가상 스크롤', () => {
    test.describe('마우스', () => {
        applyViewport(VIEWPORT.MOBILE)

        test('넘치는 표만 호버에서 막대를 보이고 넘치지 않는 표의 높이는 표와 같다', async ({ page }) => {
            await gotoStable(page, TABLE_DOC_PATH)
            const wideTable = locateTableContainer(page, WIDE_TABLE_TEXT)
            const wideParts = locateScrollParts(wideTable)
            const narrowTable = locateTableContainer(page, NARROW_TABLE_TEXT)
            const narrowParts = locateScrollParts(narrowTable)

            expect((await readHorizontalScroll(wideParts.viewport)).maxScrollLeft).toBeGreaterThan(0)
            await expect(wideParts.viewport).toHaveCSS('scrollbar-width', 'none')
            await expect(wideParts.track).toHaveAttribute('data-scrollable', 'true')
            await wideTable.hover()
            await expect(wideParts.track).toHaveCSS('opacity', '1')

            await expect(narrowParts.track).toHaveAttribute('data-scrollable', 'false')
            await narrowTable.hover()
            await expect(narrowParts.track).toHaveCSS('opacity', '0')
            expect((await readRect(narrowTable)).height).toBe((await readRect(narrowTable.locator(TABLE_SELECTOR))).height)

            const { scrollWidth, innerWidth } = await page.evaluate(() => ({
                scrollWidth: document.documentElement.scrollWidth,
                innerWidth: window.innerWidth,
            }))
            expect(scrollWidth).toBeLessThanOrEqual(innerWidth)
        })

        test('막대가 마지막 행의 글자를 덮지 않고 끌면 표가 가로로 움직인다', async ({ page }) => {
            await gotoStable(page, TABLE_DOC_PATH)
            const tableContainer = locateTableContainer(page, WIDE_TABLE_TEXT)
            const { viewport, thumb } = locateScrollParts(tableContainer)
            await tableContainer.scrollIntoViewIfNeeded()
            await tableContainer.hover()

            const textBottom = await readLowestTextBottom(tableContainer.locator(LAST_ROW_CELL_SELECTOR))
            expect((await readRect(thumb)).top).toBeGreaterThanOrEqual(textBottom)

            await dragThumb(page, thumb, THUMB_DRAG_PX)
            expect((await readHorizontalScroll(viewport)).scrollLeft).toBeGreaterThan(0)
        })

        test('표 위 세로 휠은 문서를 스크롤하고 표는 가로로 움직이지 않는다', async ({ page }) => {
            await gotoStable(page, TABLE_DOC_PATH)
            const { viewport } = locateScrollParts(locateTableContainer(page, WIDE_TABLE_TEXT))
            await viewport.scrollIntoViewIfNeeded()
            const center = await readCenter(viewport)
            expect(await isPointInside(viewport, center)).toBe(true)
            const { scrollY } = await readWindowScroll(page)
            await page.mouse.move(center.x, center.y)
            await page.mouse.wheel(0, WHEEL_DELTA_PX)

            await expect.poll(async () => (await readWindowScroll(page)).scrollY).toBe(scrollY + WHEEL_DELTA_PX)
            expect((await readHorizontalScroll(viewport)).scrollLeft).toBe(0)
        })

        test('표 위 마우스 드래그는 스크롤이 아니라 글자 선택이다', async ({ page }) => {
            await gotoStable(page, TABLE_DOC_PATH)
            const tableContainer = locateTableContainer(page, WIDE_TABLE_TEXT)
            const { viewport } = locateScrollParts(tableContainer)
            await viewport.scrollIntoViewIfNeeded()
            const center = await readCenter(tableContainer.locator(FIRST_ROW_CELL_SELECTOR).nth(2))
            expect(await isPointInside(viewport, center)).toBe(true)
            await page.mouse.move(center.x, center.y)
            await page.mouse.down()
            await page.mouse.move(center.x - SELECTION_DRAG_PX, center.y, { steps: DRAG_STEP_COUNT })
            await page.mouse.up()

            expect(await page.evaluate(() => window.getSelection()?.toString().length ?? 0)).toBeGreaterThan(0)
            await expect(viewport).toHaveAttribute('data-dragging', 'false')
            expect((await readHorizontalScroll(viewport)).scrollLeft).toBe(0)
        })

        test('표가 고정 헤더 아래로 지나갈 때 막대가 헤더 위로 올라오지 않는다', async ({ page }) => {
            await gotoStable(page, TABLE_DOC_PATH)
            const { track } = locateScrollParts(locateTableContainer(page, WIDE_TABLE_TEXT))
            const { top, height } = await readRect(track)
            await page.evaluate(
                (offset) => window.scrollBy({ top: offset, behavior: 'instant' }),
                top + height - HEADER_HEIGHT_MOBILE_PX + HEADER_OVERLAP_PX,
            )
            await waitForLayoutFrames(page)
            await track.evaluate((element) => element.setAttribute('data-visible', 'true'))

            expect((await readRect(track)).top).toBeLessThan(HEADER_HEIGHT_MOBILE_PX)
            const isTrackOnTop = await track.evaluate((element) => {
                const { left, top: trackTop, width, height: trackHeight } = element.getBoundingClientRect()

                return element.contains(document.elementFromPoint(left + width / 2, trackTop + trackHeight / 2))
            })
            expect(isTrackOnTop).toBe(false)
        })

        test('RTL 에서는 표가 오른쪽에서 시작하고 막대도 그 방향을 따른다', async ({ page }) => {
            await gotoStable(page, TABLE_DOC_PATH)
            const tableContainer = locateTableContainer(page, WIDE_TABLE_TEXT)
            await tableContainer.evaluate((element, direction) => {
                element.setAttribute('dir', direction)
                window.dispatchEvent(new Event('resize'))
            }, RTL_DIRECTION)
            await waitForLayoutFrames(page)
            const { viewport, thumb } = locateScrollParts(tableContainer)
            await tableContainer.scrollIntoViewIfNeeded()
            await tableContainer.hover()

            await expect(viewport).toHaveCSS('direction', RTL_DIRECTION)
            expect((await readHorizontalScroll(viewport)).scrollLeft).toBe(0)
            const viewportRect = await readRect(viewport)
            await expect
                .poll(async () => {
                    const thumbRect = await readRect(thumb)

                    const gapToEnd = viewportRect.left + viewportRect.width - (thumbRect.left + thumbRect.width)

                    return gapToEnd - (thumbRect.left - viewportRect.left)
                })
                .toBeLessThan(0)

            await dragThumb(page, thumb, -THUMB_DRAG_PX)
            expect((await readHorizontalScroll(viewport)).scrollLeft).toBeLessThan(0)
        })
    })

    test('표 글자가 첫 HTML 에 들어 있다', async ({ request }) => {
        const html = await (await request.get(TABLE_DOC_PATH)).text()

        expect(html).toContain(WIDE_TABLE_TEXT)
        expect(html).toContain('data-slot="table-container"')
        expect(html).toContain('data-slot="virtual-scroll-viewport"')
    })
})
