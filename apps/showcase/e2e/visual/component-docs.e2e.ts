import { expect, test, type Page } from '@playwright/test'
import { COMPONENT_DOC_COUNT, COMPONENT_DOC_PAGES, COMPONENT_DOC_SLOT, findComponentDocPage, STAGE_READY_STATE } from '../support/component-docs'
import { COMPONENTS_PATH, PRESETS, toRouteId, VIEWPORT, VIEWPORTS } from '../support/constants'
import { gotoStable } from '../support/navigation'
import { createPresetStorageState, expectPresetApplied } from '../support/preset'
import { applyViewport } from '../support/viewport'

const FIXED_NOW = new Date('2026-12-05T10:00:00+09:00')
const STAGE_VIEWPORT = VIEWPORT.DESKTOP
const STAGE_PRESET = PRESETS[0]
const FIRST_SCREEN_PATHS = [
    COMPONENTS_PATH,
    findComponentDocPage('button').path,
    findComponentDocPage('slider').path,
    findComponentDocPage('dialog').path,
] as const
const NOT_FOUND_PATH = `${COMPONENTS_PATH}/does-not-exist`
const NOT_FOUND_ROUTE_ID = 'not-found'
const NOT_FOUND_VIEWPORTS = [VIEWPORT.MOBILE, VIEWPORT.DESKTOP] as const
const LOG_FEED_LOAD_MORE_NAME = '더 불러오기'
const SPINNER_SLOT = '[data-slot="spinner"]'

const STAGE_SETTLED_CONDITIONS: Partial<Record<string, (page: Page) => Promise<void>>> = {
    'log-feed': async (page) => {
        const stage = page.locator(COMPONENT_DOC_SLOT.STAGE)
        await expect(stage.getByRole('button', { name: LOG_FEED_LOAD_MORE_NAME })).toHaveCount(0)
        await expect(stage.locator(SPINNER_SLOT)).toHaveCount(0)
    },
}

const readStagePageClip = (page: Page) =>
    page.locator(COMPONENT_DOC_SLOT.STAGE).evaluate((stage) => {
        const rect = stage.getBoundingClientRect()
        const left = Math.round(rect.left + window.scrollX)
        const top = Math.round(rect.top + window.scrollY)

        return { x: left, y: top, width: Math.round(rect.right + window.scrollX) - left, height: Math.round(rect.bottom + window.scrollY) - top }
    })

test.describe(`컴포넌트 무대 시각 회귀 ${STAGE_VIEWPORT.id} ${STAGE_PRESET.id}`, { tag: '@visual' }, () => {
    applyViewport(STAGE_VIEWPORT, { storageState: createPresetStorageState(STAGE_PRESET.preset) })

    test('무대 캡처 대상은 생성 데이터의 81종이다', () => {
        expect(COMPONENT_DOC_PAGES).toHaveLength(COMPONENT_DOC_COUNT)
    })

    for (const docPage of COMPONENT_DOC_PAGES) {
        test(`${docPage.path} 데모 무대가 기준 이미지와 일치한다`, async ({ page }) => {
            await page.clock.setFixedTime(FIXED_NOW)
            await gotoStable(page, docPage.path)
            await expectPresetApplied(page, STAGE_PRESET.preset)
            await expect(page.locator(COMPONENT_DOC_SLOT.STAGE)).toHaveAttribute('data-state', STAGE_READY_STATE)
            await STAGE_SETTLED_CONDITIONS[docPage.slug]?.(page)

            await expect(page).toHaveScreenshot([docPage.routeId, `stage--${STAGE_VIEWPORT.id}--${STAGE_PRESET.id}.png`], {
                fullPage: true,
                clip: await readStagePageClip(page),
            })
        })
    }
})

for (const viewport of VIEWPORTS) {
    for (const { id: presetId, preset } of PRESETS) {
        test.describe(`컴포넌트 문서 첫 화면 시각 회귀 ${viewport.id} ${presetId}`, { tag: '@visual' }, () => {
            applyViewport(viewport, { storageState: createPresetStorageState(preset) })

            for (const path of FIRST_SCREEN_PATHS) {
                test(`${path} 첫 화면이 기준 이미지와 일치한다`, async ({ page }) => {
                    await page.clock.setFixedTime(FIXED_NOW)
                    await gotoStable(page, path)
                    await expectPresetApplied(page, preset)

                    await expect(page).toHaveScreenshot([toRouteId(path), `first-screen--${viewport.id}--${presetId}.png`])
                })
            }
        })
    }
}

for (const viewport of NOT_FOUND_VIEWPORTS) {
    test.describe(`404 화면 시각 회귀 ${viewport.id} ${STAGE_PRESET.id}`, { tag: '@visual' }, () => {
        applyViewport(viewport, { storageState: createPresetStorageState(STAGE_PRESET.preset) })

        test(`${NOT_FOUND_PATH} 한국어 404 첫 화면이 기준 이미지와 일치한다`, async ({ page }) => {
            await gotoStable(page, NOT_FOUND_PATH)
            await expectPresetApplied(page, STAGE_PRESET.preset)

            await expect(page).toHaveScreenshot([NOT_FOUND_ROUTE_ID, `first-screen--${viewport.id}--${STAGE_PRESET.id}.png`])
        })
    })
}
