import { expect, test } from '@playwright/test'
import { VIEWPORTS } from '../support/constants'
import { readDocumentOverflow } from '../support/geometry'
import { readWindowScroll } from '../support/interaction'
import { listModalTargets, openModalTarget } from '../support/modal-targets'
import { gotoStable } from '../support/navigation'
import { readLayoutShifts, readScrollbarGutter, recordSettledLayout } from '../support/overlay'
import { applyViewport } from '../support/viewport'

const HIDE_SCROLLBARS_ARGUMENT = '--hide-scrollbars'
const CLASSIC_SCROLLBARS_ARGUMENT = '--disable-features=OverlayScrollbar'

test.use({ launchOptions: { ignoreDefaultArgs: [HIDE_SCROLLBARS_ARGUMENT], args: [CLASSIC_SCROLLBARS_ARGUMENT] } })

test.describe('모달 오버레이를 열어도 문서 레이아웃이 밀리지 않는다', () => {
    for (const viewport of VIEWPORTS) {
        test.describe(viewport.id, () => {
            applyViewport(viewport)

            for (const target of listModalTargets(viewport)) {
                test(`${target.path} ${target.title} 를 열어도 기존 요소의 위치와 크기, 스크롤 위치가 그대로다`, async ({ page }) => {
                    await gotoStable(page, target.path)
                    const closedGutter = await readScrollbarGutter(page)
                    expect(closedGutter.nativeScrollbarWidth).toBeGreaterThan(0)
                    expect(closedGutter.documentGutter).toBe(0)

                    await target.prepare?.(page)
                    await target.locateTrigger(page).scrollIntoViewIfNeeded()
                    const layoutRecord = await recordSettledLayout(page)
                    const closedScroll = await readWindowScroll(page)

                    await openModalTarget(page, target)

                    const { recordedCount, shifted } = await readLayoutShifts(layoutRecord)
                    expect(recordedCount).toBeGreaterThan(0)
                    expect(shifted).toEqual([])
                    expect(await readWindowScroll(page)).toEqual(closedScroll)
                    expect((await readScrollbarGutter(page)).documentGutter).toBe(0)
                    expect((await readDocumentOverflow(page)).horizontal).toBe(0)
                })
            }
        })
    }
})
