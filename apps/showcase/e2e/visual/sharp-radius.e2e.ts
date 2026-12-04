import { expect, test } from '@playwright/test'
import { ROUTES, SHARP_PRESET, SHARP_PRESET_ID, VIEWPORTS } from '../support/constants'
import { gotoStable } from '../support/navigation'
import { createPresetStorageState, expectPresetApplied } from '../support/preset'
import { expectRadiusTokensResolved } from '../support/radius'
import { applyViewport } from '../support/viewport'

for (const viewport of VIEWPORTS) {
    test.describe(`sharp 시각 회귀 스냅샷 ${viewport.id} ${SHARP_PRESET_ID}`, { tag: '@visual' }, () => {
        applyViewport(viewport, { storageState: createPresetStorageState(SHARP_PRESET) })

        for (const route of ROUTES) {
            test(`${route.path} sharp 전체 페이지가 기준 이미지와 일치한다`, async ({ page }) => {
                await gotoStable(page, route.path)
                await expectPresetApplied(page, SHARP_PRESET)
                await expectRadiusTokensResolved(page, SHARP_PRESET.radius)

                await expect(page).toHaveScreenshot([route.id, `${viewport.id}--${SHARP_PRESET_ID}.png`], { fullPage: true })
            })
        }
    })
}
