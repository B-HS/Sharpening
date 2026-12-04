import { expect, test } from '@playwright/test'
import { DEFAULT_PRESET } from '../../src/shared/constants/preset'
import { ROUTES, SHARP_PRESET, VIEWPORTS } from '../support/constants'
import { gotoStable } from '../support/navigation'
import { createPresetStorageState, expectPresetApplied } from '../support/preset'
import {
    expectRadiusTokensResolved,
    isControlSlot,
    isNonZeroRadius,
    RADIUS_TOKEN_PX,
    readRadiusElements,
    toExpectedCorners,
    toRadiusCorners,
} from '../support/radius'
import { applyViewport } from '../support/viewport'

const MICRO_CONTROL_CORNER_KEY = toRadiusCorners(RADIUS_TOKEN_PX.micro.control).join()
const MICRO_CORNER_KEYS = [MICRO_CONTROL_CORNER_KEY, toRadiusCorners(RADIUS_TOKEN_PX.micro.thumb).join()]

for (const viewport of VIEWPORTS) {
    test.describe(`sharp 모드 컨트롤 반경 ${viewport.id}`, () => {
        applyViewport(viewport, { storageState: createPresetStorageState(SHARP_PRESET) })

        for (const route of ROUTES) {
            test(`${route.path} 보이는 모든 요소의 border-radius 가 0px 이다`, async ({ page }) => {
                await gotoStable(page, route.path)
                await expectPresetApplied(page, SHARP_PRESET)
                await expectRadiusTokensResolved(page, SHARP_PRESET.radius)

                const elements = await readRadiusElements(page)
                const controls = elements.filter(isControlSlot)

                expect(controls.length).toBeGreaterThan(0)
                expect(controls.filter((element) => element.corners.join() !== toExpectedCorners(SHARP_PRESET.radius, element).join())).toEqual([])
                expect(elements.filter(isNonZeroRadius)).toEqual([])
            })
        }
    })

    test.describe(`micro 모드 컨트롤 반경 ${viewport.id}`, () => {
        applyViewport(viewport)

        for (const route of ROUTES) {
            test(`${route.path} 컨트롤은 반경 토큰대로 2px · 1px 이고 그 밖의 둥근 요소는 슬롯 없는 네이티브 컨트롤뿐이다`, async ({ page }) => {
                await gotoStable(page, route.path)
                await expectPresetApplied(page, DEFAULT_PRESET)
                await expectRadiusTokensResolved(page, DEFAULT_PRESET.radius)

                const elements = await readRadiusElements(page)
                const controls = elements.filter(isControlSlot)

                expect(controls.filter(({ corners }) => corners.join() === MICRO_CONTROL_CORNER_KEY).length).toBeGreaterThan(0)
                expect(controls.filter((element) => element.corners.join() !== toExpectedCorners(DEFAULT_PRESET.radius, element).join())).toEqual([])

                const rounded = elements.filter(isNonZeroRadius)
                const roundedWithUnknownSlot = rounded.filter((element) => element.slot !== '' && !isControlSlot(element))
                expect(roundedWithUnknownSlot).toEqual([])

                const roundedWithoutSlot = rounded.filter(({ slot }) => slot === '')
                expect(roundedWithoutSlot.filter(({ corners }) => !MICRO_CORNER_KEYS.includes(corners.join()))).toEqual([])
            })
        }
    })
}
