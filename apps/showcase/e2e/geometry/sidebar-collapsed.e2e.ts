import { expect, test, type Locator, type Page } from '@playwright/test'
import {
    HAIRLINE_WIDTH_PX,
    HEADER_HEIGHT_DESKTOP_PX,
    MD_UP_VIEWPORTS,
    RAIL_COLLAPSED_WIDTH_PX,
    RAIL_WIDTH_PX,
    ROUTE_PATH,
    SLOT,
    SUB_BAR_HEIGHT_PX,
} from '../support/constants'
import { readDocumentOverflow, readOverflowingDescendants, readRect, readRightHairline } from '../support/geometry'
import { SIDEBAR_TOGGLE_SHORTCUT, waitForSidebarState } from '../support/interaction'
import { gotoStable } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const COLLAPSE_BUTTON_NAME = '사이드바 접기'
const EXPAND_BUTTON_NAME = '사이드바 펼치기'
const NAV_ITEM_LABELS = ['관측 개요', '배포 목록', '리소스 할당', '보관 정책']
const NAV_ITEM_HEIGHT_PX = 36
const WIDTH_TRANSITION_TIMES_MS = [0, 45, 90, 135, 180]

const readIconPositions = (sidebar: Locator) =>
    sidebar.locator('svg').evaluateAll((icons) =>
        icons.map((icon) => {
            const { left, top } = icon.getBoundingClientRect()

            return { left, top }
        }),
    )

const readTransitionFrames = async (sidebar: Locator) => {
    await sidebar.evaluate(
        (element) =>
            new Promise<void>((resolve) => {
                const pause = () => {
                    const animations = element.getAnimations({ subtree: true })
                    if (animations.length === 0) {
                        requestAnimationFrame(pause)
                        return
                    }

                    animations.forEach((animation) => animation.pause())
                    resolve()
                }
                element.querySelector<HTMLButtonElement>('[data-slot="sidebar-header"] button')?.click()
                requestAnimationFrame(pause)
            }),
    )

    const frames: { width: number; icons: Awaited<ReturnType<typeof readIconPositions>> }[] = []
    for (const time of WIDTH_TRANSITION_TIMES_MS) {
        await sidebar.evaluate(
            (element, currentTime) =>
                element.getAnimations({ subtree: true }).forEach((animation) => {
                    animation.currentTime = currentTime
                }),
            time,
        )
        frames.push({ width: (await readRect(sidebar)).width, icons: await readIconPositions(sidebar) })
    }

    await sidebar.evaluate((element) => element.getAnimations({ subtree: true }).forEach((animation) => animation.finish()))

    return frames
}

const collapseSidebar = async (page: Page) => {
    await gotoStable(page, ROUTE_PATH.PAAS_CONSOLE)
    await page.getByRole('button', { name: COLLAPSE_BUTTON_NAME, exact: true }).click()

    return waitForSidebarState(page, true)
}

for (const viewport of MD_UP_VIEWPORTS) {
    test.describe(`접힌 Sidebar 와 2단 헤더 정합 ${viewport.id}`, () => {
        applyViewport(viewport)

        test(`${ROUTE_PATH.PAAS_CONSOLE} 접힌 Sidebar 헤더와 우측 2단 보조 헤더의 하단 경계 차이가 0px 이다`, async ({ page }) => {
            const sidebar = await collapseSidebar(page)

            const sidebarRect = await readRect(sidebar)
            const sidebarHeaderRect = await readRect(page.locator(SLOT.SIDEBAR_HEADER))
            const subBarRect = await readRect(page.locator(SLOT.SUB_BAR))

            expect(sidebarRect.width).toBe(RAIL_COLLAPSED_WIDTH_PX)
            expect(sidebarHeaderRect.top).toBe(HEADER_HEIGHT_DESKTOP_PX)
            expect(sidebarHeaderRect.bottom - subBarRect.bottom).toBe(0)
            expect(sidebarHeaderRect.top - subBarRect.top).toBe(0)
            expect(sidebarHeaderRect.height).toBe(SUB_BAR_HEIGHT_PX)
            expect(subBarRect.height).toBe(SUB_BAR_HEIGHT_PX)
        })

        test(`${ROUTE_PATH.PAAS_CONSOLE} 접힌 Sidebar 의 수직선이 보조 헤더 시작점과 이어지고 가로 넘침이 없다`, async ({ page }) => {
            const sidebar = await collapseSidebar(page)

            const sidebarHairline = await readRightHairline(sidebar)
            const brandHairline = await readRightHairline(page.locator(SLOT.THEME_BAR_BRAND))
            const subBarRect = await readRect(page.locator(SLOT.SUB_BAR))

            expect(sidebarHairline.lineWidth).toBe(HAIRLINE_WIDTH_PX)
            expect(sidebarHairline.lineLeft + sidebarHairline.lineWidth).toBe(RAIL_COLLAPSED_WIDTH_PX)
            expect(subBarRect.left).toBe(RAIL_COLLAPSED_WIDTH_PX)
            expect(subBarRect.right).toBe(viewport.width)
            expect(brandHairline.lineLeft + brandHairline.lineWidth).toBe(RAIL_WIDTH_PX)

            expect(await readOverflowingDescendants(sidebar)).toEqual([])
            expect((await readDocumentOverflow(page)).horizontal).toBe(0)
        })

        test(`${ROUTE_PATH.PAAS_CONSOLE} 접힌 Sidebar 항목은 아이콘만 가운데에 남기고 라벨을 접근성 이름으로 보존한다`, async ({ page }) => {
            const sidebar = await collapseSidebar(page)
            const navItems = sidebar.locator(SLOT.SIDEBAR_NAV_ITEM)
            await expect(navItems).toHaveCount(NAV_ITEM_LABELS.length)
            await expect(page.getByRole('button', { name: EXPAND_BUTTON_NAME, exact: true })).toBeFocused()

            for (const [index, label] of NAV_ITEM_LABELS.entries()) {
                const navItem = navItems.nth(index)
                const icon = navItem.locator('svg')
                await expect(navItem).toHaveAttribute('aria-label', label)
                await expect(navItem).toHaveAttribute('title', label)
                expect((await readRect(navItem.getByText(label, { exact: true }))).width).toBe(0)
                await expect(icon).toHaveCount(1)

                const navItemRect = await readRect(navItem)
                const iconRect = await readRect(icon)
                expect(navItemRect.width).toBe(RAIL_COLLAPSED_WIDTH_PX - HAIRLINE_WIDTH_PX)
                expect(navItemRect.height).toBe(NAV_ITEM_HEIGHT_PX)
                expect(iconRect.left + iconRect.width / 2).toBe(RAIL_COLLAPSED_WIDTH_PX / 2)
                expect(iconRect.top + iconRect.height / 2).toBe(navItemRect.top + navItemRect.height / 2)
            }
        })

        test(`${ROUTE_PATH.PAAS_CONSOLE} 접고 펴는 동안 폭만 바뀌고 아이콘은 제자리에 있다`, async ({ page }) => {
            await page.emulateMedia({ reducedMotion: 'no-preference' })
            await gotoStable(page, ROUTE_PATH.PAAS_CONSOLE)
            const sidebar = page.locator(SLOT.SIDEBAR)
            const icons = await readIconPositions(sidebar)
            expect(icons).toHaveLength(NAV_ITEM_LABELS.length + 1)

            const closing = await readTransitionFrames(sidebar)
            await waitForSidebarState(page, true)
            const opening = await readTransitionFrames(sidebar)
            await waitForSidebarState(page, false)

            expect(closing.map(({ width }) => width)).toEqual(closing.map(({ width }) => width).toSorted((a, b) => b - a))
            expect([closing[0].width, closing.at(-1)?.width]).toEqual([RAIL_WIDTH_PX, RAIL_COLLAPSED_WIDTH_PX])
            expect([opening[0].width, opening.at(-1)?.width]).toEqual([RAIL_COLLAPSED_WIDTH_PX, RAIL_WIDTH_PX])
            for (const frame of [...closing, ...opening]) expect(frame.icons).toEqual(icons)
        })

        test(`${ROUTE_PATH.PAAS_CONSOLE} 단축키로 접었다 펴면 Sidebar 폭과 헤더 정합이 원래대로 돌아온다`, async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.PAAS_CONSOLE)

            await page.keyboard.press(SIDEBAR_TOGGLE_SHORTCUT)
            const collapsedSidebar = await waitForSidebarState(page, true)
            expect((await readRect(collapsedSidebar)).width).toBe(RAIL_COLLAPSED_WIDTH_PX)

            await page.keyboard.press(SIDEBAR_TOGGLE_SHORTCUT)
            const expandedSidebar = await waitForSidebarState(page, false)
            const sidebarHeaderRect = await readRect(page.locator(SLOT.SIDEBAR_HEADER))
            const subBarRect = await readRect(page.locator(SLOT.SUB_BAR))

            expect((await readRect(expandedSidebar)).width).toBe(RAIL_WIDTH_PX)
            expect(sidebarHeaderRect.bottom - subBarRect.bottom).toBe(0)
            expect(subBarRect.left).toBe(RAIL_WIDTH_PX)
            await expect(page.getByRole('button', { name: COLLAPSE_BUTTON_NAME, exact: true })).toHaveCount(1)
        })
    })
}
