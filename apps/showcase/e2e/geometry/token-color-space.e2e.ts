import { expect, test } from '@playwright/test'
import { ROUTE_PATH, VIEWPORT } from '../support/constants'
import { gotoStable } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const OKLCH_FUNCTION_PATTERN = /oklch\(/g
const LAB_FUNCTION_PATTERN = /(?<!ok)lab\(/g
const OKLCH_COMPUTED_COLOR_PATTERN = /^oklch\(/

test.describe(`토큰 색 공간 ${VIEWPORT.DESKTOP.id}`, () => {
    applyViewport(VIEWPORT.DESKTOP)

    test('빌드된 스타일시트가 토큰 색을 oklch() 그대로 내보내고 lab() 대체 색을 만들지 않으며 계산 색도 oklch() 이다', async ({ page }) => {
        await gotoStable(page, ROUTE_PATH.HOME)
        const hrefs = await page
            .locator('link[rel="stylesheet"]')
            .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? '').filter((href) => href.length > 0))
        expect(hrefs.length).toBeGreaterThan(0)

        const stylesheets = await Promise.all(hrefs.map(async (href) => (await page.request.get(href)).text()))
        const css = stylesheets.join('\n')

        expect(css.match(OKLCH_FUNCTION_PATTERN)?.length ?? 0).toBeGreaterThan(0)
        expect(css.match(LAB_FUNCTION_PATTERN) ?? []).toEqual([])
        expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toMatch(OKLCH_COMPUTED_COLOR_PATTERN)
    })
})
