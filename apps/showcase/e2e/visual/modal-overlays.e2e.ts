import { expect, test } from '@playwright/test'
import { BREAKPOINT_MD_PX, NEUTRAL_PRESETS, ROUTE_ID_BY_PATH, ROUTE_PATH, VIEWPORT } from '../support/constants'
import { SIDEBAR_TOGGLE_SHORTCUT, waitForSidebarState } from '../support/interaction'
import { listModalTargets, MODAL_TARGET, openModalTarget } from '../support/modal-targets'
import { gotoStable, waitForLayoutFrames } from '../support/navigation'
import { expectRegionScreenshot } from '../support/overlay'
import { createPresetStorageState, expectPresetApplied } from '../support/preset'
import { applyViewport } from '../support/viewport'

const CAPTURE_VIEWPORTS = [VIEWPORT.MOBILE, VIEWPORT.DESKTOP] as const
const INVITE_INVALID_STATE_ID = 'invite-dialog-invalid'
const INVITE_SUBMIT_BUTTON_NAME = '초대 발송'
const INVITE_EMAIL_ERROR = '유효한 이메일 주소를 입력하세요.'
const SIDEBAR_COLLAPSED_STATE_ID = 'sidebar-collapsed'

for (const viewport of CAPTURE_VIEWPORTS) {
    for (const { id: presetId, preset } of NEUTRAL_PRESETS) {
        test.describe(`모달 계열 시각 회귀 스냅샷 ${viewport.id} ${presetId}`, { tag: '@visual' }, () => {
            const snapshotName = `${viewport.id}--${presetId}.png`

            applyViewport(viewport, { storageState: createPresetStorageState(preset) })

            for (const target of listModalTargets(viewport)) {
                test(`${target.path} 열린 ${target.title} 영역이 기준 이미지와 일치한다`, async ({ page }) => {
                    await gotoStable(page, target.path)
                    await expectPresetApplied(page, preset)
                    const { overlay } = await openModalTarget(page, target)

                    await expectRegionScreenshot(page, overlay, [ROUTE_ID_BY_PATH[target.path], target.id, snapshotName])
                })
            }

            test(`${MODAL_TARGET.INVITE_DIALOG.path} 검증 오류가 표시된 ${MODAL_TARGET.INVITE_DIALOG.title} 영역이 기준 이미지와 일치한다`, async ({
                page,
            }) => {
                await gotoStable(page, MODAL_TARGET.INVITE_DIALOG.path)
                await expectPresetApplied(page, preset)
                const { overlay } = await openModalTarget(page, MODAL_TARGET.INVITE_DIALOG)

                await overlay.getByRole('button', { name: INVITE_SUBMIT_BUTTON_NAME, exact: true }).press('Enter')
                await expect(overlay.getByRole('alert')).toHaveText(INVITE_EMAIL_ERROR)
                await waitForLayoutFrames(page)

                await expectRegionScreenshot(page, overlay, [
                    ROUTE_ID_BY_PATH[MODAL_TARGET.INVITE_DIALOG.path],
                    INVITE_INVALID_STATE_ID,
                    snapshotName,
                ])
            })

            if (viewport.width >= BREAKPOINT_MD_PX) {
                test(`${ROUTE_PATH.PAAS_CONSOLE} 접힌 Sidebar 영역이 기준 이미지와 일치한다`, async ({ page }) => {
                    await gotoStable(page, ROUTE_PATH.PAAS_CONSOLE)
                    await expectPresetApplied(page, preset)

                    await page.keyboard.press(SIDEBAR_TOGGLE_SHORTCUT)
                    const sidebar = await waitForSidebarState(page, true)

                    await expectRegionScreenshot(page, sidebar, [ROUTE_ID_BY_PATH[ROUTE_PATH.PAAS_CONSOLE], SIDEBAR_COLLAPSED_STATE_ID, snapshotName])
                })
            }
        })
    }
}
