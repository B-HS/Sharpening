import { expect, test, type Locator, type Page } from '@playwright/test'
import {
    BAR_CELL_WIDTH_PX,
    BRAND_CELL_WIDTH_MOBILE_PX,
    BREAKPOINT_MD_PX,
    BREAKPOINT_SM_PX,
    BREAKPOINT_XL_PX,
    COMPONENTS_PATH,
    HAIRLINE_WIDTH_PX,
    HEADER_HEIGHT_DESKTOP_PX,
    HEADER_HEIGHT_MOBILE_PX,
    RAIL_WIDTH_PX,
    ROUTE_PATH,
    ROUTES,
    SLOT,
    VIEWPORTS,
} from '../support/constants'
import { readFocusIndicators } from '../support/focus'
import { readDocumentOverflow, readRect, readTextLineCount, scrollDocumentToEnd } from '../support/geometry'
import { gotoStable } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const SINGLE_LINE = 1
const SINGLE_FOCUS_LINE = 1
const TRANSPARENT_BACKGROUND = 'rgba(0, 0, 0, 0)'
const NAV_CELL_SELECTOR = ':scope > a, :scope > button'
const SWITCHER_BUTTON_SELECTOR = ':scope > :not([data-slot="theme-bar-scroll"]) button'
const NAV_CELL_LABEL = { COMPONENTS: '컴포넌트', EXAMPLES: '페이지 예시', SKILLS: 'Skills 설치' } as const
const NAV_CELL_LABELS: readonly string[] = Object.values(NAV_CELL_LABEL)
const BELOW_SM_HIDDEN_NAV_CELL_LABELS: readonly string[] = [NAV_CELL_LABEL.SKILLS]
const SWITCHER_BUTTON_COUNT = 2
const FOCUS_LEFT_SCOPE_STATUS = 'outside'

const ACTIVE_CELL_CASES = [
    { path: ROUTE_PATH.HOME, active: [] },
    { path: ROUTE_PATH.EXAMPLES, active: [{ label: NAV_CELL_LABEL.EXAMPLES, ariaCurrent: 'page' }] },
    { path: ROUTE_PATH.PAAS_CONSOLE, active: [{ label: NAV_CELL_LABEL.EXAMPLES, ariaCurrent: 'true' }] },
    { path: COMPONENTS_PATH, active: [{ label: NAV_CELL_LABEL.COMPONENTS, ariaCurrent: 'page' }] },
    { path: ROUTE_PATH.SKILLS, active: [{ label: NAV_CELL_LABEL.SKILLS, ariaCurrent: 'page' }] },
] as const

const readVisibleNavCellLabels = (viewportWidth: number) =>
    viewportWidth >= BREAKPOINT_SM_PX ? NAV_CELL_LABELS : NAV_CELL_LABELS.filter((label) => !BELOW_SM_HIDDEN_NAV_CELL_LABELS.includes(label))

const readBorderWidths = (locator: Locator) =>
    locator.evaluate((element) => {
        const style = getComputedStyle(element)

        return {
            top: Number.parseFloat(style.borderTopWidth),
            right: Number.parseFloat(style.borderRightWidth),
            bottom: Number.parseFloat(style.borderBottomWidth),
            left: Number.parseFloat(style.borderLeftWidth),
        }
    })

const readForegroundColor = (page: Page) =>
    page.evaluate(() => {
        const probe = document.createElement('span')
        probe.style.backgroundColor = 'var(--sp-foreground)'
        document.body.append(probe)
        const color = getComputedStyle(probe).backgroundColor
        probe.remove()

        return color
    })

const locateStripCells = async (page: Page, visibleNavCellLabels: readonly string[]) => {
    const header = page.locator(SLOT.THEME_BAR)
    const brand = header.locator(SLOT.THEME_BAR_BRAND)
    const navCells = header.locator(SLOT.SITE_NAV).locator(NAV_CELL_SELECTOR).filter({ visible: true })
    const switcherButtons = header.locator(SWITCHER_BUTTON_SELECTOR)

    await expect(brand).toHaveCount(1)
    await expect(navCells).toHaveCount(visibleNavCellLabels.length)
    await expect(switcherButtons).toHaveCount(SWITCHER_BUTTON_COUNT)

    return { header, brand, navCells: await navCells.all(), switcherButtons: await switcherButtons.all() }
}

for (const viewport of VIEWPORTS) {
    const expectedHeaderHeight = viewport.width < BREAKPOINT_MD_PX ? HEADER_HEIGHT_MOBILE_PX : HEADER_HEIGHT_DESKTOP_PX
    const expectedCellHeight = expectedHeaderHeight - HAIRLINE_WIDTH_PX
    const expectedBrandWidth = viewport.width < BREAKPOINT_MD_PX ? BRAND_CELL_WIDTH_MOBILE_PX : RAIL_WIDTH_PX
    const visibleNavCellLabels = readVisibleNavCellLabels(viewport.width)
    const headerFocusableCount = 1 + visibleNavCellLabels.length + SWITCHER_BUTTON_COUNT

    test.describe(`ThemeBar 기하 불변식 ${viewport.id}`, () => {
        applyViewport(viewport)

        for (const route of ROUTES) {
            test(`${route.path} 가로 스크롤 래퍼가 넘치지 않고 세로 스크롤 트랩이 없다`, async ({ page }) => {
                await gotoStable(page, route.path)

                const scrollWrapper = page.locator(SLOT.THEME_BAR_SCROLL)
                const scrollMetrics = await scrollWrapper.evaluate((element) => ({
                    scrollWidth: element.scrollWidth,
                    clientWidth: element.clientWidth,
                    scrollHeight: element.scrollHeight,
                    clientHeight: element.clientHeight,
                }))

                await expect(scrollWrapper).toHaveCSS('overflow-x', 'auto')
                await expect(scrollWrapper).toHaveCSS('overflow-y', 'hidden')
                expect(scrollMetrics.scrollHeight).toBe(scrollMetrics.clientHeight)
                expect(scrollMetrics.scrollWidth).toBe(scrollMetrics.clientWidth)
            })

            test(`${route.path} 최상단 헤더가 ${expectedHeaderHeight}px 높이의 sticky top 0 이고 아래 1px 선만 가진다`, async ({ page }) => {
                await gotoStable(page, route.path)

                const header = page.locator(SLOT.THEME_BAR)
                const headerRect = await readRect(header)

                expect(headerRect.top).toBe(0)
                expect(headerRect.height).toBe(expectedHeaderHeight)
                await expect(header).toHaveCSS('position', 'sticky')
                await expect(header).toHaveCSS('top', '0px')
                expect(await readBorderWidths(header)).toEqual({ top: 0, right: 0, bottom: HAIRLINE_WIDTH_PX, left: 0 })
            })
        }

        for (const { path, active } of ACTIVE_CELL_CASES) {
            test(`${path} 헤더 셀이 간격 없는 한 줄 스트립으로 바 높이를 채우고 오른쪽 1px 선으로만 나뉜다`, async ({ page }) => {
                await gotoStable(page, path)
                const { header, brand, navCells, switcherButtons } = await locateStripCells(page, visibleNavCellLabels)
                const headerRect = await readRect(header)
                const stripCells = [brand, ...navCells]
                const stripRects = await Promise.all(stripCells.map((cell) => readRect(cell)))
                const switcherRects = await Promise.all(switcherButtons.map((button) => readRect(button)))

                expect(stripRects[0].left).toBe(0)
                expect(stripRects[0].width).toBe(expectedBrandWidth)

                for (const [index, cell] of stripCells.entries()) {
                    const rect = stripRects[index]
                    expect(rect.top).toBe(headerRect.top)
                    expect(rect.height).toBe(expectedCellHeight)
                    expect(rect.left).toBe(stripRects[index - 1]?.right ?? 0)
                    expect(await readBorderWidths(cell)).toEqual({ top: 0, right: HAIRLINE_WIDTH_PX, bottom: 0, left: 0 })
                    expect(await readTextLineCount(cell)).toBe(SINGLE_LINE)
                }

                for (const [index, navCell] of navCells.entries()) {
                    await expect(navCell).toHaveText(new RegExp(`^${visibleNavCellLabels[index]}`))

                    if (viewport.width >= BREAKPOINT_XL_PX) {
                        expect(stripRects[index + 1].width).toBe(BAR_CELL_WIDTH_PX)
                    }
                }

                expect(switcherRects[0].left).toBe((await readRect(page.locator(SLOT.THEME_BAR_SCROLL))).right)
                expect(switcherRects.at(-1)?.right).toBe(viewport.width)

                for (const [index, button] of switcherButtons.entries()) {
                    const rect = switcherRects[index]
                    expect(rect.top).toBe(headerRect.top)
                    expect(rect.height).toBe(expectedCellHeight)
                    expect(rect.left).toBe(switcherRects[index - 1]?.right ?? switcherRects[0].left)
                    expect(await readBorderWidths(button)).toEqual({ top: 0, right: 0, bottom: 0, left: HAIRLINE_WIDTH_PX })
                }
            })

            test(`${path} 현재 위치의 메뉴 셀만 aria-current 를 갖고 헤더 아래 선 안쪽을 채운 활성 배경을 가진다`, async ({ page }) => {
                await gotoStable(page, path)
                const { header, navCells } = await locateStripCells(page, visibleNavCellLabels)
                const headerRect = await readRect(header)
                const foregroundColor = await readForegroundColor(page)
                const visibleActive = active.filter((entry) => visibleNavCellLabels.includes(entry.label))

                const currentCells = await Promise.all(
                    navCells.map(async (cell, index) => ({
                        label: visibleNavCellLabels[index],
                        ariaCurrent: await cell.getAttribute('aria-current'),
                    })),
                )
                expect(currentCells.filter((cell) => cell.ariaCurrent !== null)).toEqual(visibleActive)

                for (const [index, cell] of navCells.entries()) {
                    const isActive = visibleActive.some((entry) => entry.label === visibleNavCellLabels[index])
                    await expect(cell).toHaveCSS('background-color', isActive ? foregroundColor : TRANSPARENT_BACKGROUND)

                    if (isActive) {
                        const rect = await readRect(cell)
                        expect(rect.top).toBe(headerRect.top)
                        expect(rect.bottom).toBe(headerRect.bottom - HAIRLINE_WIDTH_PX)
                    }
                }
            })
        }

        test(`${ROUTE_PATH.PAAS_CONSOLE} Tab 으로 닿는 헤더 셀 ${headerFocusableCount}개의 포커스 표시가 정확히 한 줄이고 테두리 셀은 바깥 outline 이나 링을 겹치지 않는다`, async ({
            page,
        }) => {
            await gotoStable(page, ROUTE_PATH.PAAS_CONSOLE)
            const { endStatus, verdicts } = await readFocusIndicators(page, page.locator(SLOT.THEME_BAR), false)

            expect(endStatus).toBe(FOCUS_LEFT_SCOPE_STATUS)
            expect(verdicts).toHaveLength(headerFocusableCount)
            for (const verdict of verdicts) {
                expect(verdict, verdict.name).toMatchObject({ hasRest: true, hasIndicator: true })
                expect(verdict.hasFrame && verdict.hasOuterLine, verdict.name).toBe(false)
                expect(verdict.lines, verdict.name).toHaveLength(SINGLE_FOCUS_LINE)
            }
        })

        test(`${ROUTE_PATH.HOME} ${NAV_CELL_LABEL.SKILLS} 셀은 ${BREAKPOINT_SM_PX}px 미만에서 display none 이고 그 이상에서 ${NAV_CELL_LABEL.COMPONENTS} 셀과 같은 display 의 한 줄 셀이다`, async ({
            page,
        }) => {
            await gotoStable(page, ROUTE_PATH.HOME)
            const skillsCell = page.locator(SLOT.SITE_NAV).getByRole('link', { name: NAV_CELL_LABEL.SKILLS, exact: true, includeHidden: true })

            await expect(skillsCell).toHaveCount(1)
            await expect(skillsCell).toHaveAttribute('href', ROUTE_PATH.SKILLS)

            if (viewport.width < BREAKPOINT_SM_PX) {
                await expect(skillsCell).toBeHidden()
                await expect(skillsCell).toHaveCSS('display', 'none')
                return
            }

            const componentsCell = page.locator(SLOT.SITE_NAV).getByRole('link', { name: NAV_CELL_LABEL.COMPONENTS, exact: true })
            const componentsCellDisplay = await componentsCell.evaluate((element) => getComputedStyle(element).display)

            await expect(skillsCell).toBeVisible()
            await expect(skillsCell).toHaveCSS('display', componentsCellDisplay)
            expect(await readTextLineCount(skillsCell)).toBe(SINGLE_LINE)
        })

        test(`${ROUTE_PATH.TECH_BLOG} 문서를 끝까지 스크롤해도 헤더가 뷰포트 최상단에 남는다`, async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.TECH_BLOG)

            const overflowBeforeScroll = await readDocumentOverflow(page)
            expect(overflowBeforeScroll.vertical).toBeGreaterThan(0)

            const scrollY = await scrollDocumentToEnd(page)
            expect(scrollY).toBeGreaterThan(0)

            const headerRect = await readRect(page.locator(SLOT.THEME_BAR))
            expect(headerRect.top).toBe(0)
            expect(headerRect.height).toBe(expectedHeaderHeight)
        })
    })
}
