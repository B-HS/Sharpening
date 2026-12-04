import { expect, test } from '@playwright/test'
import {
    BELOW_LG_VIEWPORTS,
    COARSE_POINTER_QUERY,
    HIT_SCAN_LIMIT_PX,
    SMALL_ICON_BUTTON_MAX_PX,
    TOUCH_TARGET_MIN_PX,
    VIEWPORT,
} from '../support/constants'
import { expectTouchHitAreas, readDocumentOverflow, readRect, readTouchHitAreas } from '../support/geometry'
import { listModalTargets, MODAL_CLOSE_BUTTON_NAME, MODAL_TARGET, openModalTarget } from '../support/modal-targets'
import { gotoStable, waitForLayoutFrames } from '../support/navigation'
import { closeOverlayWithEscape, OVERLAY_OPEN_STATE, type OverlayActivation } from '../support/overlay'
import { applyViewport } from '../support/viewport'

const ESCAPE_VIEWPORTS = [VIEWPORT.MOBILE, VIEWPORT.DESKTOP] as const
const ESCAPE_ACTIVATIONS: readonly { activation: OverlayActivation; title: string }[] = [
    { activation: 'keyboard', title: '키보드로' },
    { activation: 'click', title: '클릭으로' },
]
const COMMAND_QUERY = 'layout'
const COMMAND_OPTION_COUNT = 3
const COMMAND_FILTERED_OPTION_COUNT = 1
const COMMAND_TOGGLE_SHORTCUT = 'Control+k'
const DRAWER_DRAG_CLOSE_THRESHOLD_PX = 64
const DRAWER_DRAG_STEP_COUNT = 4
const DRAWER_HANDLE_SELECTOR = ':scope > div:first-child'
const UNTRANSFORMED = 'none'
const CALENDAR_MONTH_BUTTON_PATTERN = /^(이전|다음) 달$/
const CALENDAR_MONTH_BUTTON_COUNT = 2

test.describe('모달 오버레이 닫기와 포커스 복귀', () => {
    for (const viewport of ESCAPE_VIEWPORTS) {
        test.describe(viewport.id, () => {
            applyViewport(viewport)

            for (const target of listModalTargets(viewport)) {
                for (const { activation, title } of ESCAPE_ACTIVATIONS) {
                    test(`${target.path} ${target.title} 를 ${title} 열고 Escape 로 닫으면 포커스가 트리거로 돌아온다`, async ({ page }) => {
                        await gotoStable(page, target.path)
                        const { trigger, overlay } = await openModalTarget(page, target, activation)

                        await closeOverlayWithEscape(page, { overlay, focusTarget: trigger })
                    })
                }
            }
        })
    }
})

test.describe('Command 팔레트 키보드 동작', () => {
    for (const viewport of ESCAPE_VIEWPORTS) {
        test.describe(viewport.id, () => {
            applyViewport(viewport)

            test('검색어가 있으면 Escape 는 검색어만 지우고, 한 번 더 누르면 닫고 포커스를 트리거로 돌려준다', async ({ page }) => {
                await gotoStable(page, MODAL_TARGET.COMMAND_PALETTE.path)
                const { trigger, overlay } = await openModalTarget(page, MODAL_TARGET.COMMAND_PALETTE)
                const input = overlay.getByRole('combobox')
                const options = overlay.getByRole('option')
                await expect(input).toBeFocused()
                await expect(options).toHaveCount(COMMAND_OPTION_COUNT)

                await page.keyboard.type(COMMAND_QUERY)
                await expect(input).toHaveValue(COMMAND_QUERY)
                await expect(options).toHaveCount(COMMAND_FILTERED_OPTION_COUNT)

                await page.keyboard.press('Escape')
                await waitForLayoutFrames(page)
                await expect(overlay).toHaveAttribute('data-state', OVERLAY_OPEN_STATE)
                await expect(overlay).toBeVisible()
                await expect(input).toHaveValue('')
                await expect(options).toHaveCount(COMMAND_OPTION_COUNT)
                await expect(input).toBeFocused()

                await closeOverlayWithEscape(page, { overlay, focusTarget: trigger })
            })

            test('단축키로 열면 검색창에 포커스가 가고, 같은 단축키로 닫힌다', async ({ page }) => {
                await gotoStable(page, MODAL_TARGET.COMMAND_PALETTE.path)
                const overlay = MODAL_TARGET.COMMAND_PALETTE.locateOverlay(page)
                await expect(overlay).toHaveCount(0)

                await page.keyboard.press(COMMAND_TOGGLE_SHORTCUT)
                await expect(overlay).toBeVisible()
                await expect(overlay.getByRole('combobox')).toBeFocused()

                await page.keyboard.press(COMMAND_TOGGLE_SHORTCUT)
                await expect(overlay).toBeHidden()
            })
        })
    }
})

test.describe('Drawer 핸들 드래그', () => {
    applyViewport(VIEWPORT.DESKTOP)

    for (const { title, distancePx, isClosed } of [
        { title: '임계치보다 1px 덜 끌면 닫히지 않고 제자리로 돌아온다', distancePx: DRAWER_DRAG_CLOSE_THRESHOLD_PX - 1, isClosed: false },
        { title: '임계치만큼 끌면 닫히고 포커스가 트리거로 돌아온다', distancePx: DRAWER_DRAG_CLOSE_THRESHOLD_PX, isClosed: true },
    ]) {
        test(title, async ({ page }) => {
            await gotoStable(page, MODAL_TARGET.AUDIT_DRAWER.path)
            const { trigger, overlay } = await openModalTarget(page, MODAL_TARGET.AUDIT_DRAWER)
            const handleRect = await readRect(overlay.locator(DRAWER_HANDLE_SELECTOR))
            const restRect = await readRect(overlay)
            const start = { x: Math.round(handleRect.left + handleRect.width / 2), y: Math.round(handleRect.top + handleRect.height / 2) }

            await page.mouse.move(start.x, start.y)
            await page.mouse.down()
            await page.mouse.move(start.x, start.y + distancePx, { steps: DRAWER_DRAG_STEP_COUNT })
            await waitForLayoutFrames(page)
            expect((await readRect(overlay)).top - restRect.top).toBe(distancePx)
            await page.mouse.up()

            if (isClosed) {
                await expect(overlay).toBeHidden()
                await expect(trigger).toBeFocused()
                return
            }

            await waitForLayoutFrames(page)
            await expect(overlay).toHaveAttribute('data-state', OVERLAY_OPEN_STATE)
            await expect(overlay).toHaveCSS('transform', UNTRANSFORMED)
            expect((await readRect(overlay)).top).toBe(restRect.top)
        })
    }
})

test.describe('모달 안 작은 아이콘 버튼 터치 영역', () => {
    for (const viewport of BELOW_LG_VIEWPORTS) {
        test.describe(viewport.id, () => {
            applyViewport(viewport, { hasTouch: true, isMobile: true })

            for (const target of listModalTargets(viewport).filter((candidate) => candidate.closeButtonInset !== null)) {
                test(`${target.path} ${target.title} 의 닫기 버튼은 굵은 포인터에서 히트 영역이 44px 이상이고 표면 안에 있다`, async ({ page }) => {
                    await gotoStable(page, target.path)
                    expect(await page.evaluate((query) => window.matchMedia(query).matches, COARSE_POINTER_QUERY)).toBe(true)
                    const { overlay } = await openModalTarget(page, target)
                    const closeButton = overlay.getByRole('button', { name: MODAL_CLOSE_BUTTON_NAME, exact: true })
                    await expect(closeButton).toHaveCount(1)

                    const hitAreas = await readTouchHitAreas(closeButton, {
                        maxControlSizePx: SMALL_ICON_BUTTON_MAX_PX,
                        scanLimitPx: HIT_SCAN_LIMIT_PX,
                    })
                    expect(hitAreas).toHaveLength(1)
                    expectTouchHitAreas(hitAreas, TOUCH_TARGET_MIN_PX)

                    const overlayRect = await readRect(overlay)
                    const closeRect = await readRect(closeButton)
                    const hitAreaOverhangPx = (TOUCH_TARGET_MIN_PX - closeRect.width) / 2
                    expect(closeRect.top - hitAreaOverhangPx).toBeGreaterThanOrEqual(overlayRect.top)
                    expect(closeRect.right + hitAreaOverhangPx).toBeLessThanOrEqual(overlayRect.right)
                    expect((await readDocumentOverflow(page)).horizontal).toBe(0)
                })
            }

            test(`${MODAL_TARGET.INCIDENT_SHEET.path} ${MODAL_TARGET.INCIDENT_SHEET.title} 안 Calendar 의 달 이동 버튼은 굵은 포인터에서 히트 영역이 44px 이상이다`, async ({
                page,
            }) => {
                await gotoStable(page, MODAL_TARGET.INCIDENT_SHEET.path)
                expect(await page.evaluate((query) => window.matchMedia(query).matches, COARSE_POINTER_QUERY)).toBe(true)
                const { overlay } = await openModalTarget(page, MODAL_TARGET.INCIDENT_SHEET)
                const monthButtons = overlay.getByRole('button', { name: CALENDAR_MONTH_BUTTON_PATTERN })
                await expect(monthButtons).toHaveCount(CALENDAR_MONTH_BUTTON_COUNT)

                const hitAreas = await readTouchHitAreas(monthButtons, {
                    maxControlSizePx: SMALL_ICON_BUTTON_MAX_PX,
                    scanLimitPx: HIT_SCAN_LIMIT_PX,
                })
                expect(hitAreas).toHaveLength(CALENDAR_MONTH_BUTTON_COUNT)
                expectTouchHitAreas(hitAreas, TOUCH_TARGET_MIN_PX)
                expect((await readDocumentOverflow(page)).horizontal).toBe(0)
            })
        })
    }
})
