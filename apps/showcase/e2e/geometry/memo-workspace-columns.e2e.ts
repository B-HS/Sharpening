import { expect, test, type Page } from '@playwright/test'
import {
    HEADER_HEIGHT_DESKTOP_PX,
    LIST_BAR_HEIGHT_PX,
    LIST_ROW_HEIGHT_PX,
    MD_UP_VIEWPORTS,
    RAIL_COLLAPSED_WIDTH_PX,
    RAIL_WIDTH_PX,
    ROUTE_PATH,
    SLOT,
    SUB_BAR_HEIGHT_PX,
    VIEWPORT,
} from '../support/constants'
import { readDocumentOverflow, readRect } from '../support/geometry'
import { gotoStable, waitForLayoutFrames } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const COLUMN_WIDTH_PX = 320
const BODY_MIN_WIDTH_PX = 480
const LAYOUT_HEIGHT_PX = 900
const PINNED_SHELL = { hiddenOverflow: 0, scrollTop: 0 }
const COLUMN_SLOT = {
    LIST: '[data-slot="memo-list-column"]',
    BODY: '[data-slot="memo-body-column"]',
    PANEL: '[data-slot="memo-panel"]',
} as const
const DOCKED_LAYOUTS = [
    { width: 1920, sidebarWidth: RAIL_WIDTH_PX, hasList: true },
    { width: 1376, sidebarWidth: RAIL_WIDTH_PX, hasList: true },
    { width: 1375, sidebarWidth: RAIL_COLLAPSED_WIDTH_PX, hasList: true },
    { width: 1168, sidebarWidth: RAIL_COLLAPSED_WIDTH_PX, hasList: true },
    { width: 1167, sidebarWidth: RAIL_COLLAPSED_WIDTH_PX, hasList: false },
    { width: 848, sidebarWidth: RAIL_COLLAPSED_WIDTH_PX, hasList: false },
] as const

const locateSidebar = (page: Page) => page.locator(SLOT.SIDEBAR).first()

const openComments = async (page: Page) => {
    await page.getByRole('button', { name: '주간 회의록' }).first().click()
    await page.getByRole('button', { name: /^댓글 \d+개$/ }).click()
    await waitForLayoutFrames(page)
}

for (const { width, sidebarWidth, hasList } of DOCKED_LAYOUTS) {
    test.describe(`메모 작업 공간 옆 칸을 연 배치 ${width}px`, () => {
        applyViewport({ width, height: LAYOUT_HEIGHT_PX })

        test(`본문이 ${BODY_MIN_WIDTH_PX}px 이상 남고 칸이 빈틈 없이 이어진다`, async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.MEMO_WORKSPACE)
            await openComments(page)

            await expect.poll(async () => (await readRect(locateSidebar(page))).width).toBe(sidebarWidth)
            await expect(page.locator(COLUMN_SLOT.LIST)).toBeVisible({ visible: hasList })

            const columns = [
                locateSidebar(page),
                ...(hasList ? [page.locator(COLUMN_SLOT.LIST)] : []),
                page.locator(COLUMN_SLOT.BODY),
                page.locator(COLUMN_SLOT.PANEL),
            ]
            const rects = await Promise.all(columns.map(readRect))
            const bodyRect = await readRect(page.locator(COLUMN_SLOT.BODY))
            const panelRect = await readRect(page.locator(COLUMN_SLOT.PANEL))

            for (const [index, rect] of rects.entries()) {
                expect(rect.left).toBe(rects[index - 1]?.right ?? 0)
            }

            expect(bodyRect.width).toBeGreaterThanOrEqual(BODY_MIN_WIDTH_PX)
            expect(panelRect.width).toBe(COLUMN_WIDTH_PX)
            expect(panelRect.right).toBe(width)
            expect((await readDocumentOverflow(page)).horizontal).toBe(0)
        })
    })
}

for (const viewport of MD_UP_VIEWPORTS) {
    test.describe(`메모 작업 공간 화면 틀 ${viewport.id}`, () => {
        applyViewport(viewport)

        test('모든 칸의 머리와 하단 바가 Sidebar 와 같은 줄에 놓이고 셸에 숨은 스크롤이 없다', async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.MEMO_WORKSPACE)
            const headerRect = await readRect(page.locator(SLOT.SIDEBAR_HEADER))
            const footerRect = await readRect(page.locator(`${SLOT.SIDEBAR} > :last-child`))
            const subBars = page.locator(SLOT.SUB_BAR).filter({ visible: true })
            const bottomBars = page.locator(SLOT.BOTTOM_BAR).filter({ visible: true })

            expect(headerRect.top).toBe(HEADER_HEIGHT_DESKTOP_PX)
            expect(footerRect.bottom).toBe(viewport.height)
            expect(await subBars.count()).toBeGreaterThan(0)
            expect(await bottomBars.count()).toBe(await subBars.count())

            for (const subBar of await subBars.all()) {
                const rect = await readRect(subBar)

                expect([rect.top, rect.bottom]).toEqual([headerRect.top, headerRect.bottom])
            }

            for (const bottomBar of await bottomBars.all()) {
                const rect = await readRect(bottomBar)

                expect([rect.top, rect.bottom, rect.height]).toEqual([footerRect.top, footerRect.bottom, SUB_BAR_HEIGHT_PX])
            }

            expect(
                await page
                    .locator(SLOT.MEMO_SHELL)
                    .evaluate((shell) => ({ hiddenOverflow: shell.scrollHeight - shell.clientHeight, scrollTop: shell.scrollTop })),
            ).toEqual(PINNED_SHELL)
        })
    })
}

test.describe(`메모 작업 공간 행 높이 ${VIEWPORT.DESKTOP.id}`, () => {
    applyViewport(VIEWPORT.DESKTOP)

    test('목록 행은 56px, 폴더 행은 36px, 찾은 메모 행은 56px 이다', async ({ page }) => {
        await gotoStable(page, ROUTE_PATH.MEMO_WORKSPACE)

        for (const row of await page.locator('[data-slot="memo-list-item"]').all()) {
            expect((await readRect(row)).height).toBe(LIST_ROW_HEIGHT_PX.DOUBLE)
        }

        for (const row of await locateSidebar(page).getByRole('treeitem').all()) {
            expect((await readRect(row)).height).toBe(LIST_BAR_HEIGHT_PX)
        }

        await page.keyboard.press('Control+k')

        for (const row of await page.getByRole('option').all()) {
            expect((await readRect(row)).height).toBe(LIST_ROW_HEIGHT_PX.DOUBLE)
        }
    })
})
