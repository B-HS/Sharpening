import { expect, test, type Locator, type Page } from '@playwright/test'
import { COMPONENT_DOC_SLOT, findComponentDocPage } from '../support/component-docs'
import { HEADER_HEIGHT_DESKTOP_PX, VIEWPORT } from '../support/constants'
import { readRect } from '../support/geometry'
import { readHorizontalScroll, readWindowScroll, VIRTUAL_SCROLL_SLOT } from '../support/interaction'
import { gotoStable, waitForLayoutFrames } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const LONG_LINE_FILENAME = 'regions.ts'
const SHORT_LINE_FILENAME = 'redeploy.ts'
const THUMB_X_SELECTOR = '[data-slot="virtual-scroll-thumb-x"]'
const CODE_LINE_SELECTOR = 'pre code > div'
const WHEEL_DELTA_PX = 120
const SELECTION_DRAG_PX = 160
const THUMB_DRAG_PX = 60
const DRAG_STEP_COUNT = 6
const HEADER_OVERLAP_PX = 8
const RTL_DIRECTION = 'rtl'

const { path: CODE_BLOCK_DOC_PATH } = findComponentDocPage('code-block')

const locateCodeBlock = (page: Page, filename: string) =>
    page.locator(COMPONENT_DOC_SLOT.STAGE).locator(COMPONENT_DOC_SLOT.CODE_BLOCK).filter({ hasText: filename })

const locateScrollParts = (codeBlock: Locator) => ({
    viewport: codeBlock.locator(VIRTUAL_SCROLL_SLOT.VIEWPORT),
    track: codeBlock.locator(VIRTUAL_SCROLL_SLOT.TRACK_X),
    thumb: codeBlock.locator(THUMB_X_SELECTOR),
})

const readCenter = async (locator: Locator) => {
    const { left, top, width, height } = await readRect(locator)

    return { x: Math.round(left + width / 2), y: Math.round(top + height / 2) }
}

const isPointInside = (locator: Locator, point: { x: number; y: number }) =>
    locator.evaluate((element, { x, y }) => element.contains(document.elementFromPoint(x, y)), point)

test.describe('CodeBlock 가로 가상 스크롤', () => {
    test.describe('마우스', () => {
        applyViewport(VIEWPORT.DESKTOP)

        test('긴 줄이 있는 블록만 호버에서 막대를 보이고 브라우저 스크롤바는 숨긴다', async ({ page }) => {
            await gotoStable(page, CODE_BLOCK_DOC_PATH)
            const longBlock = locateCodeBlock(page, LONG_LINE_FILENAME)
            const longParts = locateScrollParts(longBlock)
            const shortBlock = locateCodeBlock(page, SHORT_LINE_FILENAME)
            const shortParts = locateScrollParts(shortBlock)

            expect((await readHorizontalScroll(longParts.viewport)).maxScrollLeft).toBeGreaterThan(0)
            await expect(longParts.viewport).toHaveCSS('scrollbar-width', 'none')
            await expect(longParts.track).toHaveAttribute('data-scrollable', 'true')
            await longBlock.hover()
            await expect(longParts.track).toHaveCSS('opacity', '1')

            await expect(shortParts.track).toHaveAttribute('data-scrollable', 'false')
            await shortBlock.hover()
            await expect(shortParts.track).toHaveCSS('opacity', '0')
        })

        test('막대가 마지막 코드 줄을 덮지 않고 끌면 코드가 가로로 움직인다', async ({ page }) => {
            await gotoStable(page, CODE_BLOCK_DOC_PATH)
            const codeBlock = locateCodeBlock(page, LONG_LINE_FILENAME)
            const { viewport, thumb } = locateScrollParts(codeBlock)
            await codeBlock.hover()

            const lastLine = await readRect(codeBlock.locator(CODE_LINE_SELECTOR).last())
            const thumbRect = await readRect(thumb)
            expect(thumbRect.top).toBeGreaterThanOrEqual(lastLine.top + lastLine.height)

            const center = await readCenter(thumb)
            await page.mouse.move(center.x, center.y)
            await page.mouse.down()
            await page.mouse.move(center.x + THUMB_DRAG_PX, center.y, { steps: DRAG_STEP_COUNT })
            await page.mouse.up()
            expect((await readHorizontalScroll(viewport)).scrollLeft).toBeGreaterThan(0)
        })

        test('코드 위 세로 휠은 문서를 스크롤하고 코드는 가로로 움직이지 않는다', async ({ page }) => {
            await gotoStable(page, CODE_BLOCK_DOC_PATH)
            const { viewport } = locateScrollParts(locateCodeBlock(page, LONG_LINE_FILENAME))
            await viewport.scrollIntoViewIfNeeded()
            const center = await readCenter(viewport)
            expect(await isPointInside(viewport, center)).toBe(true)
            const { scrollY } = await readWindowScroll(page)
            await page.mouse.move(center.x, center.y)
            await page.mouse.wheel(0, WHEEL_DELTA_PX)

            await expect.poll(async () => (await readWindowScroll(page)).scrollY).toBe(scrollY + WHEEL_DELTA_PX)
            expect((await readHorizontalScroll(viewport)).scrollLeft).toBe(0)
        })

        test('코드 위 마우스 드래그는 스크롤이 아니라 글자 선택이다', async ({ page }) => {
            await gotoStable(page, CODE_BLOCK_DOC_PATH)
            const codeBlock = locateCodeBlock(page, LONG_LINE_FILENAME)
            const { viewport } = locateScrollParts(codeBlock)
            await viewport.scrollIntoViewIfNeeded()
            const center = await readCenter(codeBlock.locator(CODE_LINE_SELECTOR).first())
            const { left, width } = await readRect(viewport)
            const startX = Math.round(left + width / 2)
            expect(await isPointInside(viewport, { x: startX, y: center.y })).toBe(true)
            await page.mouse.move(startX, center.y)
            await page.mouse.down()
            await page.mouse.move(startX - SELECTION_DRAG_PX, center.y, { steps: DRAG_STEP_COUNT })
            await page.mouse.up()

            expect(await page.evaluate(() => window.getSelection()?.toString().length ?? 0)).toBeGreaterThan(0)
            await expect(viewport).toHaveAttribute('data-dragging', 'false')
            expect((await readHorizontalScroll(viewport)).scrollLeft).toBe(0)
        })

        test('블록이 고정 헤더 아래로 지나갈 때 막대가 헤더 위로 올라오지 않는다', async ({ page }) => {
            await gotoStable(page, CODE_BLOCK_DOC_PATH)
            const codeBlock = locateCodeBlock(page, LONG_LINE_FILENAME)
            const { track } = locateScrollParts(codeBlock)
            const { top, height } = await readRect(track)
            await page.evaluate(
                (offset) => window.scrollBy({ top: offset, behavior: 'instant' }),
                top + height - HEADER_HEIGHT_DESKTOP_PX + HEADER_OVERLAP_PX,
            )
            await waitForLayoutFrames(page)
            await track.evaluate((element) => element.setAttribute('data-visible', 'true'))

            const trackRect = await readRect(track)
            expect(trackRect.top).toBeLessThan(HEADER_HEIGHT_DESKTOP_PX)
            const isTrackOnTop = await track.evaluate((element) => {
                const { left, top: trackTop, width, height: trackHeight } = element.getBoundingClientRect()

                return element.contains(document.elementFromPoint(left + width / 2, trackTop + trackHeight / 2))
            })
            expect(isTrackOnTop).toBe(false)
        })

        test('RTL 문서에서도 코드는 왼쪽에서 시작한다', async ({ page }) => {
            await gotoStable(page, CODE_BLOCK_DOC_PATH)
            await page.evaluate((direction) => document.documentElement.setAttribute('dir', direction), RTL_DIRECTION)
            await waitForLayoutFrames(page)
            const codeBlock = locateCodeBlock(page, LONG_LINE_FILENAME)
            const { viewport, thumb } = locateScrollParts(codeBlock)

            await expect(viewport).toHaveCSS('direction', 'ltr')
            expect((await readHorizontalScroll(viewport)).scrollLeft).toBe(0)
            const thumbRect = await readRect(thumb)
            const viewportRect = await readRect(viewport)
            expect(thumbRect.left - viewportRect.left).toBeLessThan(viewportRect.width / 2)
        })
    })

    test('코드 글자가 첫 HTML 에 들어 있다', async ({ request }) => {
        const html = await (await request.get(CODE_BLOCK_DOC_PATH)).text()

        expect(html).toContain('ALLOWED_REGIONS')
        expect(html).toContain('data-slot="virtual-scroll-viewport"')
    })
})
