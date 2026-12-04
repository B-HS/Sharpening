import { expect, test } from '@playwright/test'
import { HAIRLINE_WIDTH_PX, MD_UP_VIEWPORTS, RAIL_WIDTH_PX, ROUTE_PATH, SLOT, SUB_BAR_HEIGHT_PX } from '../support/constants'
import { readRect, readRightHairline } from '../support/geometry'
import { gotoStable } from '../support/navigation'
import { applyViewport } from '../support/viewport'

for (const viewport of MD_UP_VIEWPORTS) {
    test.describe(`2단 헤더와 좌측 Sidebar 정합 ${viewport.id}`, () => {
        applyViewport(viewport)

        test(`${ROUTE_PATH.PAAS_CONSOLE} Sidebar 헤더와 우측 2단 보조 헤더의 하단 경계 차이가 0px 이다`, async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.PAAS_CONSOLE)
            await expect(page.locator(SLOT.SIDEBAR)).toBeVisible()

            const sidebarHeaderRect = await readRect(page.locator(SLOT.SIDEBAR_HEADER))
            const subBarRect = await readRect(page.locator(SLOT.SUB_BAR))

            expect(sidebarHeaderRect.bottom - subBarRect.bottom).toBe(0)
            expect(sidebarHeaderRect.top - subBarRect.top).toBe(0)
            expect(sidebarHeaderRect.height).toBe(SUB_BAR_HEIGHT_PX)
            expect(subBarRect.height).toBe(SUB_BAR_HEIGHT_PX)
        })

        test(`${ROUTE_PATH.PAAS_CONSOLE} ThemeBar 브랜드 셀과 Sidebar 의 수직선 x 좌표가 일치한다`, async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.PAAS_CONSOLE)
            await expect(page.locator(SLOT.SIDEBAR)).toBeVisible()

            const brandHairline = await readRightHairline(page.locator(SLOT.THEME_BAR_BRAND))
            const sidebarHairline = await readRightHairline(page.locator(SLOT.SIDEBAR))
            const subBarRect = await readRect(page.locator(SLOT.SUB_BAR))

            expect(brandHairline.lineWidth).toBe(HAIRLINE_WIDTH_PX)
            expect(sidebarHairline.lineWidth).toBe(HAIRLINE_WIDTH_PX)
            expect(brandHairline.lineLeft - sidebarHairline.lineLeft).toBe(0)
            expect(sidebarHairline.lineLeft + sidebarHairline.lineWidth).toBe(RAIL_WIDTH_PX)
            expect(subBarRect.left).toBe(RAIL_WIDTH_PX)
        })
    })
}
