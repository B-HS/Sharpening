import { expect, test } from '@playwright/test'
import { BREAKPOINT_MD_PX, HEADER_HEIGHT_DESKTOP_PX, HEADER_HEIGHT_MOBILE_PX, ROUTE_PATH, ROUTES, SLOT, VIEWPORTS } from '../support/constants'
import { readDocumentOverflow, readRect, scrollDocumentToEnd } from '../support/geometry'
import { gotoStable } from '../support/navigation'
import { applyViewport } from '../support/viewport'

for (const viewport of VIEWPORTS) {
    const expectedHeaderHeight = viewport.width < BREAKPOINT_MD_PX ? HEADER_HEIGHT_MOBILE_PX : HEADER_HEIGHT_DESKTOP_PX

    test.describe(`ThemeBar 기하 불변식 ${viewport.id}`, () => {
        applyViewport(viewport)

        for (const route of ROUTES) {
            test(`${route.path} 가로 스크롤 래퍼에 세로 스크롤 트랩이 없다`, async ({ page }) => {
                await gotoStable(page, route.path)

                const scrollMetrics = await page.locator(SLOT.THEME_BAR_SCROLL).evaluate((element) => ({
                    scrollHeight: element.scrollHeight,
                    clientHeight: element.clientHeight,
                }))

                expect(scrollMetrics.scrollHeight).toBe(scrollMetrics.clientHeight)
            })

            test(`${route.path} 최상단 헤더가 ${expectedHeaderHeight}px 높이의 sticky top 0 이다`, async ({ page }) => {
                await gotoStable(page, route.path)

                const header = page.locator(SLOT.THEME_BAR)
                const headerRect = await readRect(header)

                expect(headerRect.top).toBe(0)
                expect(headerRect.height).toBe(expectedHeaderHeight)
                await expect(header).toHaveCSS('position', 'sticky')
                await expect(header).toHaveCSS('top', '0px')
            })
        }

        test(`${ROUTE_PATH.TECH_BLOG} 문서를 끝까지 스크롤해도 헤더가 뷰포트 최상단에 남는다`, async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.TECH_BLOG)

            const overflowBeforeScroll = await readDocumentOverflow(page)
            expect(overflowBeforeScroll.vertical).toBeGreaterThan(0)

            const scrollY = await scrollDocumentToEnd(page)
            expect(scrollY).toBeGreaterThan(0)

            const headerRect = await readRect(page.locator(SLOT.THEME_BAR))
            expect(headerRect.top).toBe(0)
            expect(headerRect.height).toBe(expectedHeaderHeight)
        })
    })
}
