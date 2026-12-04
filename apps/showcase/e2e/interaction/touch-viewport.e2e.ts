import { expect, test } from '@playwright/test'
import {
    BELOW_LG_VIEWPORTS,
    COARSE_POINTER_QUERY,
    HIT_SCAN_LIMIT_PX,
    ROUTE_PATH,
    ROUTES,
    SLOT,
    SMALL_ICON_BUTTON_MAX_PX,
    TOUCH_TARGET_MIN_PX,
} from '../support/constants'
import { expectTouchHitAreas, readDocumentOverflow, readSquareHitCounts, readTouchHitAreas } from '../support/geometry'
import { gotoStable, gotoStableWithPausedClock } from '../support/navigation'
import { raiseToasts, TOAST_STACK_TRIGGER_NAMES } from '../support/toast'
import { applyViewport } from '../support/viewport'

const SMALL_ICON_BUTTON_SELECTOR = 'button:not([role="checkbox"], [role="radio"], [role="switch"])'
const SMALL_ICON_BUTTON_ROUTE_PATHS = new Set<string>([ROUTE_PATH.AI_WORKBENCH, ROUTE_PATH.MEDIA_STUDIO, ROUTE_PATH.TECH_BLOG])
const SMALL_ICON_BUTTON_ROUTES = ROUTES.filter((route) => SMALL_ICON_BUTTON_ROUTE_PATHS.has(route.path))
const TOAST_TRIGGER_NAME = '원문 복원'
const TOAST_CLOSE_BUTTON_SELECTOR = '[data-sonner-toast] [data-close-button]'
const FRONT_TOAST_SELECTOR = '[data-front="true"]'
const BEHIND_TOAST_SELECTOR = '[data-front="false"][data-expanded="false"]'

test.describe('터치 기기 레이아웃 뷰포트', () => {
    for (const viewport of BELOW_LG_VIEWPORTS) {
        test.describe(viewport.id, () => {
            applyViewport(viewport, { hasTouch: true, isMobile: true })

            for (const route of ROUTES) {
                test(`${route.id} 는 굵은 포인터에서도 레이아웃 뷰포트가 기기 폭을 넘지 않는다`, async ({ page }) => {
                    await gotoStable(page, route.path)

                    expect(await page.evaluate(() => window.innerWidth)).toBe(viewport.width)
                    expect((await readDocumentOverflow(page)).horizontal).toBe(0)
                })
            }

            for (const route of SMALL_ICON_BUTTON_ROUTES) {
                test(`${route.id} 의 28px 이하 아이콘 버튼은 굵은 포인터에서 가상 요소를 포함한 히트 영역이 44px 이상이다`, async ({ page }) => {
                    await gotoStable(page, route.path)
                    expect(await page.evaluate((query) => window.matchMedia(query).matches, COARSE_POINTER_QUERY)).toBe(true)

                    const hitAreas = await readTouchHitAreas(page.locator(SMALL_ICON_BUTTON_SELECTOR), {
                        maxControlSizePx: SMALL_ICON_BUTTON_MAX_PX,
                        scanLimitPx: HIT_SCAN_LIMIT_PX,
                    })
                    expect(hitAreas.length).toBeGreaterThan(0)
                    expectTouchHitAreas(hitAreas, TOUCH_TARGET_MIN_PX)
                    expect((await readDocumentOverflow(page)).horizontal).toBe(0)
                })
            }

            for (const route of SMALL_ICON_BUTTON_ROUTES) {
                test(`${route.id} 의 28px 이하 아이콘 버튼끼리는 중심 사이 가로나 세로 거리가 44px 이상이라 터치 영역이 겹치지 않는다`, async ({
                    page,
                }) => {
                    await gotoStable(page, route.path)
                    const centers = await page.locator(SMALL_ICON_BUTTON_SELECTOR).evaluateAll(
                        (elements, maxControlSizePx) =>
                            elements.flatMap((element) => {
                                const rect = element.getBoundingClientRect()

                                if (rect.width === 0 || rect.height === 0 || rect.width > maxControlSizePx || rect.height > maxControlSizePx) {
                                    return []
                                }

                                return [
                                    {
                                        name: element.getAttribute('aria-label') ?? element.textContent ?? '',
                                        x: rect.left + rect.width / 2 + window.scrollX,
                                        y: rect.top + rect.height / 2 + window.scrollY,
                                    },
                                ]
                            }),
                        SMALL_ICON_BUTTON_MAX_PX,
                    )
                    expect(centers.length).toBeGreaterThan(1)

                    const overlappingPairs = centers.flatMap((center, index) =>
                        centers
                            .slice(index + 1)
                            .filter((other) => Math.max(Math.abs(other.x - center.x), Math.abs(other.y - center.y)) < TOUCH_TARGET_MIN_PX)
                            .map((other) => `${center.name} / ${other.name}`),
                    )
                    expect(overlappingPairs).toEqual([])
                })
            }

            test('접힌 토스트 더미에서 뒤쪽 토스트의 숨은 닫기 버튼은 터치 영역 안 어느 점에서도 탭 대상이 되지 않는다', async ({ page }) => {
                await gotoStableWithPausedClock(page, ROUTE_PATH.PAAS_CONSOLE)
                const toasts = await raiseToasts(page, TOAST_STACK_TRIGGER_NAMES)
                const behindCloseButtons = toasts.and(page.locator(BEHIND_TOAST_SELECTOR)).locator(SLOT.TOAST_CLOSE_BUTTON)
                const frontCloseButton = toasts.and(page.locator(FRONT_TOAST_SELECTOR)).locator(SLOT.TOAST_CLOSE_BUTTON)
                await expect(behindCloseButtons).toHaveCount(TOAST_STACK_TRIGGER_NAMES.length - 1)
                await expect(frontCloseButton).toHaveCount(1)

                const frontHitCounts = await readSquareHitCounts(frontCloseButton, TOUCH_TARGET_MIN_PX)
                expect(frontHitCounts).toHaveLength(1)
                expect(frontHitCounts[0]?.ownHitCount).toBe(frontHitCounts[0]?.pointCount)

                const behindHitCounts = await readSquareHitCounts(behindCloseButtons, TOUCH_TARGET_MIN_PX)
                expect(behindHitCounts).toHaveLength(TOAST_STACK_TRIGGER_NAMES.length - 1)
                for (const hitCount of behindHitCounts) {
                    expect(hitCount.pointCount).toBe(TOUCH_TARGET_MIN_PX * TOUCH_TARGET_MIN_PX)
                    expect(hitCount.ownHitCount).toBe(0)
                }
            })

            test('토스트 닫기 버튼은 굵은 포인터에서 가상 요소를 포함한 히트 영역이 44px 이상이다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                await page.getByRole('button', { name: TOAST_TRIGGER_NAME }).click()
                const closeButton = page.locator(TOAST_CLOSE_BUTTON_SELECTOR)
                await expect(closeButton).toHaveCount(1)
                await expect(closeButton).toBeVisible()

                const hitAreas = await readTouchHitAreas(closeButton, { maxControlSizePx: SMALL_ICON_BUTTON_MAX_PX, scanLimitPx: HIT_SCAN_LIMIT_PX })
                expect(hitAreas).toHaveLength(1)
                expectTouchHitAreas(hitAreas, TOUCH_TARGET_MIN_PX)
                expect((await readDocumentOverflow(page)).horizontal).toBe(0)
            })
        })
    }
})
