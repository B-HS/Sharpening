import { expect, test } from '@playwright/test'
import { ROUTE_PATH, SLOT, SUB_BAR_HEIGHT_PX, VIEWPORTS } from '../support/constants'
import { readRect } from '../support/geometry'
import { gotoStable, waitForLayoutFrames } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const MENUBAR_SELECTOR = '[data-slot="menubar"]'
const SCROLLED_DOCUMENT_PX = 300
const SHORT_TABLET_VIEWPORT = { id: 'tablet-768x600', width: 768, height: 600 }

for (const viewport of VIEWPORTS) {
    test.describe(`미디어 스튜디오 보조 바 ${viewport.id}`, () => {
        applyViewport(viewport)

        test(`${ROUTE_PATH.MEDIA_STUDIO} Menubar 보조 바가 헤더 바로 아래에서 시작하고 다음 영역을 덮지 않는다`, async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.MEDIA_STUDIO)
            const menubar = page.locator(MENUBAR_SELECTOR)
            await expect(menubar).toHaveCount(1)

            const headerRect = await readRect(page.locator(SLOT.THEME_BAR))
            const menubarRect = await readRect(menubar)
            const nextRect = await readRect(menubar.locator('xpath=following-sibling::*[1]'))

            expect(menubarRect.top).toBe(headerRect.bottom)
            expect(menubarRect.height).toBe(SUB_BAR_HEIGHT_PX)
            expect(nextRect.top).toBe(menubarRect.bottom)
        })
    })
}

test.describe(`미디어 스튜디오 보조 바 고정 ${SHORT_TABLET_VIEWPORT.id}`, () => {
    applyViewport(SHORT_TABLET_VIEWPORT)

    test(`${ROUTE_PATH.MEDIA_STUDIO} 문서가 스크롤되는 태블릿에서 문서를 내려도 Menubar 보조 바가 헤더 아래에 고정된다`, async ({ page }) => {
        await gotoStable(page, ROUTE_PATH.MEDIA_STUDIO)
        await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), SCROLLED_DOCUMENT_PX)
        await waitForLayoutFrames(page)
        expect(await page.evaluate(() => window.scrollY)).toBe(SCROLLED_DOCUMENT_PX)

        const headerRect = await readRect(page.locator(SLOT.THEME_BAR))
        expect((await readRect(page.locator(MENUBAR_SELECTOR))).top).toBe(headerRect.bottom)
    })
})
