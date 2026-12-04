import { test } from '@playwright/test'
import { VIEWPORT } from '../support/constants'
import { listFloatingTargets, openFloatingTarget } from '../support/floating-targets'
import { gotoStable } from '../support/navigation'
import { closeOverlayWithEscape, closeOverlayWithOutsideClick, closeOverlayWithOutsidePressInPlace } from '../support/overlay'
import { applyViewport } from '../support/viewport'

const DISMISS_VIEWPORTS = [VIEWPORT.MOBILE, VIEWPORT.DESKTOP] as const

for (const viewport of DISMISS_VIEWPORTS) {
    test.describe(`플로팅 표면 닫기와 포커스 복귀 ${viewport.id}`, () => {
        applyViewport(viewport)

        for (const target of listFloatingTargets(viewport)) {
            test(`${target.path} ${target.title} 는 Escape 로 닫히고 포커스가 연 위치로 돌아간다`, async ({ page }) => {
                await gotoStable(page, target.path)
                const { trigger, overlay } = await openFloatingTarget(page, target)

                await closeOverlayWithEscape(page, { overlay, focusTarget: target.locateFocusAfterEscape(page, trigger) })
            })

            if (target.closesOnPointerLeave) {
                test(`${target.path} ${target.title} 는 포인터가 트리거 위에 머문 채 바깥을 누르면 닫히고 포커스가 정해진 위치에 놓인다`, async ({
                    page,
                }) => {
                    await gotoStable(page, target.path)
                    const { trigger, overlay } = await openFloatingTarget(page, target)

                    await closeOverlayWithOutsidePressInPlace(page, { overlay, focusTarget: target.locateFocusAfterOutsideClick(page, trigger) })
                })
                continue
            }

            test(`${target.path} ${target.title} 는 바깥 클릭으로 닫히고 포커스가 정해진 위치에 놓인다`, async ({ page }) => {
                await gotoStable(page, target.path)
                const { trigger, overlay } = await openFloatingTarget(page, target)

                await closeOverlayWithOutsideClick(page, { overlay, focusTarget: target.locateFocusAfterOutsideClick(page, trigger) })
            })
        }
    })
}
