import { expect, test } from '@playwright/test'
import { COMPONENTS_PATH, ROUTE_PATH, ROUTES, SLOT, toRouteId, VIEWPORT, VIEWPORTS } from '../support/constants'
import { readHangulMidWordBreaks } from '../support/geometry'
import { gotoStable } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const KEEP_ALL_WORD_BREAK = 'keep-all'
const BREAK_WORD_OVERFLOW_WRAP = 'break-word'
const LINE_BREAK_ROUTES = [...ROUTES, { id: toRouteId(COMPONENTS_PATH), path: COMPONENTS_PATH }]

test.describe(`전역 줄바꿈 규칙 ${VIEWPORT.DESKTOP.id}`, () => {
    applyViewport(VIEWPORT.DESKTOP)

    test('문서 루트가 어절 단위 줄바꿈(keep-all)과 넘치는 긴 문자열만 상자 안에서 꺾는 규칙(break-word)을 갖고 하위 요소가 물려받는다', async ({
        page,
    }) => {
        await gotoStable(page, ROUTE_PATH.HOME)
        const inherited = page.locator(`${SLOT.THEME_BAR}, main p`)
        expect(await inherited.count()).toBeGreaterThan(1)

        const styles = await page.evaluate(() => {
            const style = getComputedStyle(document.documentElement)

            return { wordBreak: style.wordBreak, overflowWrap: style.overflowWrap }
        })
        expect(styles).toEqual({ wordBreak: KEEP_ALL_WORD_BREAK, overflowWrap: BREAK_WORD_OVERFLOW_WRAP })

        const descendantStyles = await inherited.evaluateAll((elements) =>
            elements.map((element) => {
                const style = getComputedStyle(element)

                return { wordBreak: style.wordBreak, overflowWrap: style.overflowWrap }
            }),
        )
        expect(new Set(descendantStyles.map((style) => `${style.wordBreak} ${style.overflowWrap}`))).toEqual(
            new Set([`${KEEP_ALL_WORD_BREAK} ${BREAK_WORD_OVERFLOW_WRAP}`]),
        )
    })
})

for (const viewport of VIEWPORTS) {
    test.describe(`한글 줄바꿈 ${viewport.id}`, () => {
        applyViewport(viewport)

        for (const route of LINE_BREAK_ROUTES) {
            test(`${route.path} 화면의 문구가 한글 단어 중간에서 줄바꿈되지 않는다`, async ({ page }) => {
                await gotoStable(page, route.path)

                expect(await readHangulMidWordBreaks(page.locator('body'))).toEqual([])
            })
        }
    })
}
