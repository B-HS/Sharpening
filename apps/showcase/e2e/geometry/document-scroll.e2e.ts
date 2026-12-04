import { expect, test } from '@playwright/test'
import { LG_UP_VIEWPORTS, ROUTES, SPLIT_WORKBENCH_ROUTES, VIEWPORTS } from '../support/constants'
import { readDocumentOverflow, scrollDocumentToEnd } from '../support/geometry'
import { gotoStable } from '../support/navigation'
import { applyViewport } from '../support/viewport'

for (const viewport of VIEWPORTS) {
    test.describe(`문서 수준 가로 오버플로 ${viewport.id}`, () => {
        applyViewport(viewport)

        for (const route of ROUTES) {
            test(`${route.path} 문서가 뷰포트 너비를 0px 도 넘지 않는다`, async ({ page }) => {
                await gotoStable(page, route.path)

                const overflow = await readDocumentOverflow(page)

                expect(overflow.horizontal).toBe(0)
            })
        }
    })
}

for (const viewport of LG_UP_VIEWPORTS) {
    test.describe(`데스크톱 분할 워크벤치 이중 스크롤 ${viewport.id}`, () => {
        applyViewport(viewport)

        for (const route of SPLIT_WORKBENCH_ROUTES) {
            test(`${route.path} 문서 수준 스크롤 여유가 가로 세로 모두 0px 이다`, async ({ page }) => {
                await gotoStable(page, route.path)

                const overflow = await readDocumentOverflow(page)
                expect(overflow).toEqual({ vertical: 0, horizontal: 0 })

                const scrollY = await scrollDocumentToEnd(page)
                expect(scrollY).toBe(0)
            })
        }
    })
}
