import { expect, test, type Page } from '@playwright/test'
import { ADMIN_ROUTE_PATHS, LG_UP_VIEWPORTS, MD_UP_VIEWPORTS, ROUTE_PATH, SLOT, SUB_BAR_HEIGHT_PX } from '../support/constants'
import { readRect } from '../support/geometry'
import { gotoStable, waitForLayoutFrames } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const SIDEBAR_FOOTER_SELECTOR = `${SLOT.SIDEBAR} > :last-child`
const PINNED_SHELL = { hiddenOverflow: 0, scrollTop: 0 }

const readShellScroll = (page: Page) =>
    page.locator(SLOT.ADMIN_SHELL).evaluate((shell) => ({ hiddenOverflow: shell.scrollHeight - shell.clientHeight, scrollTop: shell.scrollTop }))

for (const viewport of MD_UP_VIEWPORTS) {
    test.describe(`운영 관리 콘솔 화면 틀 ${viewport.id}`, () => {
        applyViewport(viewport)

        for (const path of ADMIN_ROUTE_PATHS) {
            test(`${path} 본문 안의 숨김 문구가 셸의 스크롤 높이를 늘리지 않는다`, async ({ page }) => {
                await gotoStable(page, path)

                expect(await readShellScroll(page)).toEqual(PINNED_SHELL)
                expect((await readRect(page.locator(SLOT.ADMIN_SHELL))).bottom).toBe(viewport.height)
            })

            test(`${path} 모든 하단 바의 위 선과 아래 끝이 Sidebar 푸터와 같다`, async ({ page }) => {
                await gotoStable(page, path)
                const footerRect = await readRect(page.locator(SIDEBAR_FOOTER_SELECTOR))
                const bottomBars = page.locator(SLOT.BOTTOM_BAR).filter({ visible: true })
                expect(await bottomBars.count()).toBeGreaterThan(0)
                expect(footerRect.height).toBe(SUB_BAR_HEIGHT_PX)
                expect(footerRect.bottom).toBe(viewport.height)

                for (const bottomBar of await bottomBars.all()) {
                    const bottomBarRect = await readRect(bottomBar)

                    expect(bottomBarRect.top).toBe(footerRect.top)
                    expect(bottomBarRect.bottom).toBe(footerRect.bottom)
                }
            })
        }
    })
}

for (const viewport of LG_UP_VIEWPORTS) {
    test.describe(`메시지 목록 쪽 이동 뒤 화면 틀 ${viewport.id}`, () => {
        applyViewport(viewport)

        test(`${ROUTE_PATH.ADMIN_MESSAGE_DETAIL} 다음 쪽과 이전 쪽을 눌러도 셸이 밀리지 않는다`, async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.ADMIN_MESSAGE_DETAIL)
            await page.getByRole('button', { name: '다음 쪽', exact: true }).click()
            await page.getByRole('button', { name: '이전 쪽', exact: true }).click()
            await waitForLayoutFrames(page)

            expect(await readShellScroll(page)).toEqual(PINNED_SHELL)
        })
    })
}
