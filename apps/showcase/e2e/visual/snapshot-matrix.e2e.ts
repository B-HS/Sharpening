import { expect, test } from '@playwright/test'
import { PRESETS, ROUTES, VIEWPORTS } from '../support/constants'
import { gotoStable } from '../support/navigation'
import { createPresetStorageState, expectPresetApplied } from '../support/preset'
import { applyViewport } from '../support/viewport'

for (const viewport of VIEWPORTS) {
    for (const { id: presetId, preset } of PRESETS) {
        test.describe(`시각 회귀 스냅샷 ${viewport.id} ${presetId}`, { tag: '@visual' }, () => {
            applyViewport(viewport, { storageState: createPresetStorageState(preset) })

            for (const route of ROUTES) {
                test(`${route.path} 전체 페이지가 기준 이미지와 일치한다`, async ({ page }) => {
                    await gotoStable(page, route.path)
                    await expectPresetApplied(page, preset)

                    await expect(page).toHaveScreenshot([route.id, `${viewport.id}--${presetId}.png`], { fullPage: true })
                })
            }
        })
    }
}
