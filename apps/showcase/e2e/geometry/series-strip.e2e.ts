import { expect, test } from '@playwright/test'
import { ROUTE_PATH, VIEWPORTS } from '../support/constants'
import { readRect } from '../support/geometry'
import {
    locateSeriesStripViewport,
    readHorizontalScroll,
    readSeriesStripWidth,
    SERIES_STRIP_CARD_WIDTH_PX,
    SERIES_STRIP_CONTENT_WIDTH_PX,
    SERIES_STRIP_OVERFLOW_VIEWPORTS,
    SERIES_STRIP_REGION_NAME,
    SERIES_STRIP_STATIC_VIEWPORTS,
} from '../support/interaction'
import { gotoStable } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const TRANSPARENT_COLOR = 'rgba(0, 0, 0, 0)'
const HAIRLINE_GAP_PX = 1

test.describe('시리즈 레일 카드 채움', () => {
    for (const viewport of VIEWPORTS) {
        test.describe(viewport.id, () => {
            applyViewport(viewport)

            test('레일 뷰포트는 보더색 면을 깔지 않고 카드 사이 1px 틈만 남긴다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                const scrollViewport = locateSeriesStripViewport(page)
                const cardRects = await page
                    .getByRole('region', { name: SERIES_STRIP_REGION_NAME })
                    .getByRole('article')
                    .evaluateAll((cards) =>
                        cards.map((card) => ({ left: card.getBoundingClientRect().left, right: card.getBoundingClientRect().right })),
                    )
                expect(cardRects.length).toBeGreaterThan(1)

                await expect(scrollViewport).toHaveCSS('background-color', TRANSPARENT_COLOR)
                expect(cardRects[0].left).toBe((await readRect(scrollViewport)).left)
                for (const [index, cardRect] of cardRects.entries()) {
                    if (index > 0) {
                        expect(cardRect.left - cardRects[index - 1].right).toBe(HAIRLINE_GAP_PX)
                    }
                }
            })
        })
    }

    for (const viewport of SERIES_STRIP_STATIC_VIEWPORTS) {
        test.describe(`${viewport.id} 넘침 없음`, () => {
            applyViewport(viewport)

            test('남는 폭을 카드가 나눠 채워 마지막 카드 오른쪽에 빈 블록이 없다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                const scrollViewport = locateSeriesStripViewport(page)
                const cards = page.getByRole('region', { name: SERIES_STRIP_REGION_NAME }).getByRole('article')
                const viewportRect = await readRect(scrollViewport)

                expect(viewportRect.width).toBe(readSeriesStripWidth(viewport))
                expect((await readHorizontalScroll(scrollViewport)).maxScrollLeft).toBe(0)
                expect(viewportRect.right - (await readRect(cards.last())).right).toBe(0)
                expect((await readRect(cards.first())).width).toBeGreaterThanOrEqual(SERIES_STRIP_CARD_WIDTH_PX)
            })
        })
    }

    for (const viewport of SERIES_STRIP_OVERFLOW_VIEWPORTS) {
        test.describe(`${viewport.id} 넘침`, () => {
            applyViewport(viewport)

            test('폭이 모자라면 카드는 기준 폭을 유지하고 레일이 가로로 스크롤된다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                const scrollViewport = locateSeriesStripViewport(page)
                const cards = page.getByRole('region', { name: SERIES_STRIP_REGION_NAME }).getByRole('article')
                const viewportRect = await readRect(scrollViewport)

                expect(viewportRect.width).toBe(readSeriesStripWidth(viewport))
                expect((await readRect(cards.first())).width).toBe(SERIES_STRIP_CARD_WIDTH_PX)
                expect((await readRect(cards.last())).width).toBe(SERIES_STRIP_CARD_WIDTH_PX)
                expect((await readHorizontalScroll(scrollViewport)).maxScrollLeft).toBe(SERIES_STRIP_CONTENT_WIDTH_PX - viewportRect.width)
            })
        })
    }
})
