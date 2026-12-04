import { expect, test } from '@playwright/test'
import { BREAKPOINT_SWEEP_VIEWPORTS, ROUTES, SLOT } from '../support/constants'
import { gotoStable, waitForLayoutFrames } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const GO_TO_TOP_THRESHOLD_PX = 200
const RAIL_PROBE_FRACTIONS = [0.1, 0.5, 0.9] as const

const readRailLayout = ({ railSelector, probeFractions }: { railSelector: string; probeFractions: readonly number[] }) => {
    const rail = document.querySelector(railSelector)
    const scrollableDistance = document.documentElement.scrollHeight - window.innerHeight - (rail?.getBoundingClientRect().height ?? 0)

    if (!rail || !rail.parentElement) {
        return { railCount: document.querySelectorAll(railSelector).length, scrollableDistance, placement: null }
    }

    const parent = rail.parentElement
    const parentStyle = getComputedStyle(parent)
    const railRect = rail.getBoundingClientRect()
    const previousRect = rail.previousElementSibling?.getBoundingClientRect()

    return {
        railCount: document.querySelectorAll(railSelector).length,
        scrollableDistance,
        placement: {
            isLastChild: rail.nextElementSibling === null,
            parentDisplay: parentStyle.display,
            parentRowGap: parentStyle.rowGap,
            widthShortfall: parent.clientWidth - railRect.width,
            gapAbove: previousRect === undefined ? null : railRect.top - previousRect.bottom,
            bottomBordersAbove: probeFractions.flatMap((fraction) => {
                const x = railRect.left + railRect.width * fraction
                const hit = document.elementFromPoint(x, railRect.top - 0.5)

                if (hit === null) {
                    return []
                }

                const hitStyle = getComputedStyle(hit)
                const hitRect = hit.getBoundingClientRect()
                const isBottomBorderOnRailEdge = Number.parseFloat(hitStyle.borderBottomWidth) > 0 && hitRect.bottom === railRect.top

                return isBottomBorderOnRailEdge ? [hit.getAttribute('data-slot') ?? hit.tagName] : []
            }),
        },
    }
}

for (const viewport of BREAKPOINT_SWEEP_VIEWPORTS) {
    test.describe(`GoToTop 레일 배치 ${viewport.id}`, () => {
        applyViewport(viewport)

        for (const route of ROUTES) {
            test(`${route.path} 맨 위로 버튼이 나타나는 길이에서만 레일이 생기고 부모 폭을 채운 문서 끝에 한 줄 선으로 붙는다`, async ({ page }) => {
                await gotoStable(page, route.path)
                await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }))
                await waitForLayoutFrames(page)

                const layout = await page.evaluate(readRailLayout, { railSelector: SLOT.GO_TO_TOP_RAIL, probeFractions: RAIL_PROBE_FRACTIONS })
                const shouldReserve = layout.scrollableDistance > GO_TO_TOP_THRESHOLD_PX
                expect(layout.railCount).toBe(shouldReserve ? 1 : 0)

                if (!shouldReserve) {
                    expect(layout.placement).toBeNull()
                    return
                }

                expect(layout.placement).toEqual({
                    isLastChild: true,
                    parentDisplay: 'flex',
                    parentRowGap: 'normal',
                    widthShortfall: 0,
                    gapAbove: 0,
                    bottomBordersAbove: [],
                })
            })
        }
    })
}
