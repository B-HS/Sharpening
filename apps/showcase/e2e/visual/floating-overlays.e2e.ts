import { test } from '@playwright/test'
import { NEUTRAL_PRESETS, ROUTE_ID_BY_PATH, ROUTE_PATH, VIEWPORT } from '../support/constants'
import { listFloatingTargets, openFloatingTarget } from '../support/floating-targets'
import { gotoStable, gotoStableWithPausedClock } from '../support/navigation'
import { expectRegionScreenshot } from '../support/overlay'
import { createPresetStorageState, expectPresetApplied } from '../support/preset'
import { raiseToasts, TOAST_STACK_TRIGGER_NAMES } from '../support/toast'
import { applyViewport } from '../support/viewport'

const CAPTURE_VIEWPORTS = [VIEWPORT.MOBILE, VIEWPORT.DESKTOP] as const
const TOAST_STACK_STATE_ID = 'toast-stack'

for (const viewport of CAPTURE_VIEWPORTS) {
    for (const { id: presetId, preset } of NEUTRAL_PRESETS) {
        test.describe(`플로팅 계열 시각 회귀 스냅샷 ${viewport.id} ${presetId}`, { tag: '@visual' }, () => {
            const snapshotName = `${viewport.id}--${presetId}.png`

            applyViewport(viewport, { storageState: createPresetStorageState(preset) })

            for (const target of listFloatingTargets(viewport)) {
                test(`${target.path} 열린 ${target.title} 영역이 기준 이미지와 일치한다`, async ({ page }) => {
                    await gotoStable(page, target.path)
                    await expectPresetApplied(page, preset)
                    const { overlay } = await openFloatingTarget(page, target)

                    await expectRegionScreenshot(page, overlay, [ROUTE_ID_BY_PATH[target.path], target.id, snapshotName])
                })
            }

            test(`${ROUTE_PATH.PAAS_CONSOLE} 쌓인 토스트 영역이 기준 이미지와 일치한다`, async ({ page }) => {
                await gotoStableWithPausedClock(page, ROUTE_PATH.PAAS_CONSOLE)
                await expectPresetApplied(page, preset)
                const toasts = await raiseToasts(page, TOAST_STACK_TRIGGER_NAMES)

                await expectRegionScreenshot(page, toasts, [ROUTE_ID_BY_PATH[ROUTE_PATH.PAAS_CONSOLE], TOAST_STACK_STATE_ID, snapshotName])
            })
        })
    }
}
