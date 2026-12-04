import { expect, test, type Page } from '@playwright/test'
import { BELOW_LG_VIEWPORTS, ROUTE_PATH, SLOT, TOUCH_TARGET_MIN_PX, VIEWPORTS } from '../support/constants'
import { gotoStable } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const SCROLL_TO_LATEST_BUTTON_NAME = '최신 메시지로 이동'
const FLOATING_CONTROL_GAP_PX = 12
const CONTENT_CONTROL_SELECTOR = 'button, a[href], input, textarea, select, [role="radio"], [role="checkbox"], [role="option"]'

const readScrollerEndLayout = (page: Page) =>
    page.locator(SLOT.MESSAGE_SCROLLER).evaluate(
        (root, { buttonName, controlSelector }) => {
            const viewport = root.firstElementChild
            const button = root.querySelector(`:scope > button[aria-label="${buttonName}"]`)

            if (!(viewport instanceof HTMLElement) || !(button instanceof HTMLElement) || !viewport.lastElementChild) {
                throw new Error('MessageScroller 의 스크롤 영역, 마지막 내용, 최신 메시지 이동 버튼 중 하나가 없습니다')
            }

            button.scrollIntoView({ block: 'center', behavior: 'instant' })
            viewport.scrollTop = viewport.scrollHeight
            const viewportRect = viewport.getBoundingClientRect()
            const buttonRect = button.getBoundingClientRect()
            const controls = Array.from(viewport.querySelectorAll(controlSelector)).filter((control) => {
                const rect = control.getBoundingClientRect()

                return rect.width > 0 && rect.height > 0 && rect.bottom > viewportRect.top && rect.top < viewportRect.bottom
            })
            const coveredControls = controls.flatMap((control) => {
                const rect = control.getBoundingClientRect()
                const left = Math.max(rect.left, viewportRect.left)
                const top = Math.max(rect.top, viewportRect.top)
                const width = Math.floor(Math.min(rect.right, viewportRect.right) - left)
                const height = Math.floor(Math.min(rect.bottom, viewportRect.bottom) - top)
                const coveredPointCount = Array.from({ length: width * height }, (_, index) => ({
                    x: left + (index % width) + 0.5,
                    y: top + Math.floor(index / width) + 0.5,
                })).filter((point) => {
                    const hit = document.elementFromPoint(point.x, point.y)

                    return hit !== null && button.contains(hit)
                }).length

                return coveredPointCount > 0 ? [{ name: control.textContent ?? '', coveredPointCount }] : []
            })

            return {
                buttonTop: buttonRect.top,
                buttonCenterY: buttonRect.top + buttonRect.height / 2,
                lastContentBottom: viewport.lastElementChild.getBoundingClientRect().bottom,
                controlCount: controls.length,
                coveredControls,
            }
        },
        { buttonName: SCROLL_TO_LATEST_BUTTON_NAME, controlSelector: CONTENT_CONTROL_SELECTOR },
    )

test.describe('MessageScroller 최신 메시지 이동 버튼과 목록 끝 내용', () => {
    for (const viewport of VIEWPORTS) {
        test.describe(viewport.id, () => {
            applyViewport(viewport)

            test(`${ROUTE_PATH.AI_WORKBENCH} 목록 끝까지 스크롤하면 마지막 내용이 버튼 위 ${FLOATING_CONTROL_GAP_PX}px 이상에서 끝나고 버튼이 어떤 컨트롤도 가리지 않는다`, async ({
                page,
            }) => {
                await gotoStable(page, ROUTE_PATH.AI_WORKBENCH)
                await expect(page.locator(SLOT.MESSAGE_SCROLLER)).toHaveCount(1)
                const layout = await readScrollerEndLayout(page)

                expect(layout.controlCount).toBeGreaterThan(0)
                expect(layout.buttonTop - layout.lastContentBottom).toBeGreaterThanOrEqual(FLOATING_CONTROL_GAP_PX)
                expect(layout.coveredControls).toEqual([])
            })
        })
    }

    for (const viewport of BELOW_LG_VIEWPORTS) {
        test.describe(`${viewport.id} 굵은 포인터`, () => {
            applyViewport(viewport, { hasTouch: true, isMobile: true })

            test(`${ROUTE_PATH.AI_WORKBENCH} 목록 끝까지 스크롤하면 버튼의 44px 터치 영역이 마지막 내용과 그 안의 컨트롤을 덮지 않는다`, async ({
                page,
            }) => {
                await gotoStable(page, ROUTE_PATH.AI_WORKBENCH)
                await expect(page.locator(SLOT.MESSAGE_SCROLLER)).toHaveCount(1)
                const layout = await readScrollerEndLayout(page)

                expect(layout.controlCount).toBeGreaterThan(0)
                expect(layout.buttonCenterY - TOUCH_TARGET_MIN_PX / 2 - layout.lastContentBottom).toBeGreaterThanOrEqual(0)
                expect(layout.coveredControls).toEqual([])
            })
        })
    }
})
