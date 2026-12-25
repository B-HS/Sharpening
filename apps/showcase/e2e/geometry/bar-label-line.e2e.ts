import { expect, test } from '@playwright/test'
import { ADMIN_ROUTE_PATHS, ROUTE_PATH, SLOT, SUB_BAR_HEIGHT_PX, VIEWPORTS } from '../support/constants'
import { readOverflowingDescendants, readRect, readTextLineCount } from '../support/geometry'
import { gotoStable } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const DIRECTION_BUTTON_NAME = /텍스트 방향 전환/
const SINGLE_LINE = 1
const DEVELOPER_PORTAL_NAVIGATION_CELL_COUNT = 3
const TAB_ROUTE_PATHS = [
    ROUTE_PATH.PAAS_CONSOLE,
    ROUTE_PATH.MEDIA_STUDIO,
    ROUTE_PATH.DEVELOPER_PORTAL,
    ROUTE_PATH.TECH_BLOG,
    ROUTE_PATH.ADMIN_MEMBER_DETAIL,
] as const
const FIXED_BAR_SELECTOR = `${SLOT.SUB_BAR}, ${SLOT.BOTTOM_BAR}`

for (const viewport of VIEWPORTS) {
    test.describe(`고정 높이 바 라벨 한 줄 유지 ${viewport.id}`, () => {
        applyViewport(viewport)

        test(`${ROUTE_PATH.AI_WORKBENCH} 보조 헤더 제목이 한 줄이고 도구 버튼이 잘리지 않는다`, async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.AI_WORKBENCH)
            const title = page.getByRole('heading', { level: 1 })
            const toolbar = page.locator(SLOT.BUTTON_GROUP).filter({ has: page.getByRole('button', { name: DIRECTION_BUTTON_NAME }) })
            const toolbarButtons = toolbar.getByRole('button')
            await expect(title).toBeVisible()
            await expect(toolbar).toHaveCount(1)
            await expect(toolbarButtons).toHaveCount(2)

            expect(await readTextLineCount(title)).toBe(SINGLE_LINE)
            expect((await readRect(title)).height).toBeLessThanOrEqual(SUB_BAR_HEIGHT_PX)

            const toolbarRect = await readRect(toolbar)
            expect(toolbarRect.right).toBe(viewport.width)
            expect(await toolbar.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0)
            for (const button of await toolbarButtons.all()) {
                const buttonRect = await readRect(button)
                expect(buttonRect.left).toBeGreaterThanOrEqual(toolbarRect.left)
                expect(buttonRect.right).toBeLessThanOrEqual(toolbarRect.right)
                expect(await button.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0)
            }
        })

        test(`${ROUTE_PATH.DEVELOPER_PORTAL} 보조 바 내비게이션 라벨이 모두 한 줄이고 바 높이를 넘지 않는다`, async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.DEVELOPER_PORTAL)
            const navigationList = page.locator(SLOT.NAVIGATION_MENU_LIST).filter({ visible: true })
            const navigationCells = navigationList.locator(`${SLOT.NAVIGATION_MENU_TRIGGER}, ${SLOT.NAVIGATION_MENU_LINK}`)
            await expect(navigationList).toHaveCount(1)
            await expect(navigationCells).toHaveCount(DEVELOPER_PORTAL_NAVIGATION_CELL_COUNT)

            for (const cell of await navigationCells.all()) {
                expect(await readTextLineCount(cell)).toBe(SINGLE_LINE)
                expect((await readRect(cell)).height).toBeLessThanOrEqual(SUB_BAR_HEIGHT_PX)
            }
            expect(await navigationList.evaluate((element) => element.scrollHeight - element.clientHeight)).toBe(0)
        })

        for (const path of ADMIN_ROUTE_PATHS) {
            test(`${path} 머리와 하단 바가 ${SUB_BAR_HEIGHT_PX}px 한 줄이고 내용이 바 밖으로 넘치지 않는다`, async ({ page }) => {
                await gotoStable(page, path)
                const bars = page.locator(FIXED_BAR_SELECTOR).filter({ visible: true })
                expect(await bars.count()).toBeGreaterThan(1)

                for (const bar of await bars.all()) {
                    expect((await readRect(bar)).height).toBe(SUB_BAR_HEIGHT_PX)
                    expect(await bar.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0)
                    expect(await readOverflowingDescendants(bar)).toEqual([])
                }
            })
        }

        for (const path of TAB_ROUTE_PATHS) {
            test(`${path} 탭 라벨이 모두 한 줄이고 탭 바에 세로 스크롤이 생기지 않는다`, async ({ page }) => {
                await gotoStable(page, path)
                const visibleTriggers = page.locator(SLOT.TABS_TRIGGER).filter({ visible: true })
                const visibleLists = page.locator(SLOT.TABS_LIST).filter({ visible: true })
                expect(await visibleTriggers.count()).toBeGreaterThan(1)
                expect(await visibleLists.count()).toBeGreaterThan(0)

                for (const trigger of await visibleTriggers.all()) {
                    expect(await readTextLineCount(trigger)).toBe(SINGLE_LINE)
                }
                for (const list of await visibleLists.all()) {
                    expect(await list.evaluate((element) => element.scrollHeight - element.clientHeight)).toBe(0)
                }
            })
        }
    })
}
