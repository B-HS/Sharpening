import { expect, test, type Locator, type Page } from '@playwright/test'
import { COMPONENT_CATEGORIES, COMPONENT_DOC_COUNT, COMPONENT_DOC_PAGES, COMPONENT_DOC_SLOT, findComponentDocPage } from '../support/component-docs'
import {
    BELOW_LG_VIEWPORTS,
    BELOW_MD_VIEWPORTS,
    BREAKPOINT_MD_PX,
    COMPONENTS_PATH,
    HAIRLINE_WIDTH_PX,
    HEADER_HEIGHT_DESKTOP_PX,
    HEADER_HEIGHT_MOBILE_PX,
    LG_UP_VIEWPORTS,
    MD_UP_VIEWPORTS,
    RAIL_WIDTH_PX,
    SLOT,
    SUB_BAR_HEIGHT_PX,
    TOC_RAIL_WIDTH_PX,
    VIEWPORT,
    VIEWPORTS,
} from '../support/constants'
import { expectClippedCellGrid, expectGridContentFit, readDocumentOverflow, readRect, readRightHairline } from '../support/geometry'
import { gotoStable, waitForLayoutFrames } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const LAYOUT_PATHS = [COMPONENTS_PATH, findComponentDocPage('button').path, findComponentDocPage('dialog').path] as const
const STICKY_SCROLL_PROBE_PX = 600
const SIDEBAR_SCROLL_VIEWPORT_SLOT = 'scroll-area-viewport'
const OVERVIEW_GRID_SELECTOR = `${COMPONENT_DOC_SLOT.CATEGORY} ul`

const OVERVIEW_COLUMN_COUNT_BY_VIEWPORT: Record<(typeof VIEWPORTS)[number]['id'], number> = {
    [VIEWPORT.MOBILE.id]: 1,
    [VIEWPORT.TABLET.id]: 2,
    [VIEWPORT.DESKTOP.id]: 3,
    [VIEWPORT.QHD.id]: 8,
    [VIEWPORT.UHD.id]: 12,
}

const readBottomHairlineTop = (locator: Locator) =>
    locator.evaluate((element) => {
        const lineWidth = Number.parseFloat(getComputedStyle(element).borderBottomWidth)

        return { lineWidth, lineTop: element.getBoundingClientRect().bottom - lineWidth }
    })

const appendContentScrollRoom = async (page: Page) => {
    await page.locator(SLOT.SUB_BAR).evaluate((subBar) => {
        const scrollRoom = document.createElement('div')
        scrollRoom.style.height = `${window.innerHeight}px`
        scrollRoom.style.flexShrink = '0'
        subBar.parentElement?.append(scrollRoom)
    })
    await waitForLayoutFrames(page)
}

const scrollWindowTo = async (page: Page, top: number) => {
    const scrollY = await page.evaluate((scrollTop) => {
        window.scrollTo({ top: scrollTop, behavior: 'instant' })

        return window.scrollY
    }, top)
    await waitForLayoutFrames(page)

    return scrollY
}

const readVerticalScrollers = (container: Locator, excludedSelector: string) =>
    container.evaluate(
        (root, excluded) =>
            [root, ...Array.from(root.querySelectorAll('*'))]
                .filter((element) => !element.closest(excluded))
                .filter((element) => {
                    const overflowY = getComputedStyle(element).overflowY

                    return (overflowY === 'auto' || overflowY === 'scroll') && element.scrollHeight > element.clientHeight
                })
                .map((element) => element.getAttribute('data-slot') ?? element.tagName.toLowerCase()),
        excludedSelector,
    )

const expectDesktopCross = async (page: Page) => {
    const sidebar = page.locator(SLOT.SIDEBAR)
    const sidebarHeader = page.locator(SLOT.SIDEBAR_HEADER)
    const subBar = page.locator(SLOT.SUB_BAR)
    await expect(sidebar).toHaveCount(1)
    await expect(sidebarHeader).toHaveCount(1)
    await expect(subBar).toHaveCount(1)

    expect(await readRightHairline(sidebar)).toEqual({ lineWidth: HAIRLINE_WIDTH_PX, lineLeft: RAIL_WIDTH_PX - HAIRLINE_WIDTH_PX })

    const sidebarHeaderRect = await readRect(sidebarHeader)
    const subBarRect = await readRect(subBar)
    expect(sidebarHeaderRect.top).toBe(HEADER_HEIGHT_DESKTOP_PX)
    expect(sidebarHeaderRect.height).toBe(SUB_BAR_HEIGHT_PX)
    expect(subBarRect.top).toBe(HEADER_HEIGHT_DESKTOP_PX)
    expect(subBarRect.height).toBe(SUB_BAR_HEIGHT_PX)
    expect(subBarRect.left).toBe(RAIL_WIDTH_PX)
    expect(subBarRect.right).toBe(page.viewportSize()?.width)

    const expectedLine = { lineWidth: HAIRLINE_WIDTH_PX, lineTop: HEADER_HEIGHT_DESKTOP_PX + SUB_BAR_HEIGHT_PX - HAIRLINE_WIDTH_PX }
    expect(await readBottomHairlineTop(sidebarHeader)).toEqual(expectedLine)
    expect(await readBottomHairlineTop(subBar)).toEqual(expectedLine)
    expect(await sidebarHeader.evaluate((element) => getComputedStyle(element).borderBottomColor)).toBe(
        await subBar.evaluate((element) => getComputedStyle(element).borderBottomColor),
    )
}

for (const viewport of VIEWPORTS) {
    test.describe(`컴포넌트 문서 레이아웃 기하 ${viewport.id}`, () => {
        applyViewport(viewport)

        for (const path of LAYOUT_PATHS) {
            test(`${path} 주 헤더 높이가 ${viewport.width < BREAKPOINT_MD_PX ? HEADER_HEIGHT_MOBILE_PX : HEADER_HEIGHT_DESKTOP_PX}px 이고 문서가 가로로 넘치지 않는다`, async ({
                page,
            }) => {
                await gotoStable(page, path)

                expect((await readRect(page.locator(SLOT.THEME_BAR))).height).toBe(
                    viewport.width < BREAKPOINT_MD_PX ? HEADER_HEIGHT_MOBILE_PX : HEADER_HEIGHT_DESKTOP_PX,
                )
                expect((await readDocumentOverflow(page)).horizontal).toBe(0)
            })

            test(`${path} 문서 영역은 창 스크롤 하나로만 스크롤되고 안쪽에 세로 스크롤 영역이 생기지 않는다`, async ({ page }) => {
                await gotoStable(page, path)
                const shell = page.locator(COMPONENT_DOC_SLOT.SHELL)
                await expect(shell).toHaveCount(1)

                expect(await readVerticalScrollers(page.locator('main'), `${SLOT.SIDEBAR}, ${COMPONENT_DOC_SLOT.STAGE}`)).toEqual([])
                await expect(page.locator('body')).toHaveCSS('overflow-y', 'visible')
            })
        }
    })
}

for (const viewport of MD_UP_VIEWPORTS) {
    test.describe(`컴포넌트 문서 사이드바와 보조 헤더 십자 정렬 ${viewport.id}`, () => {
        applyViewport(viewport)

        for (const path of LAYOUT_PATHS) {
            test(`${path} 사이드바 오른쪽 선 x=${RAIL_WIDTH_PX - HAIRLINE_WIDTH_PX} 과 두 헤더 아래 선 y=${HEADER_HEIGHT_DESKTOP_PX + SUB_BAR_HEIGHT_PX - HAIRLINE_WIDTH_PX} 가 스크롤 전후 모두 단차 없이 만난다`, async ({
                page,
            }) => {
                await gotoStable(page, path)
                await expectDesktopCross(page)

                await appendContentScrollRoom(page)
                expect(await scrollWindowTo(page, STICKY_SCROLL_PROBE_PX)).toBe(STICKY_SCROLL_PROBE_PX)
                await expectDesktopCross(page)
            })

            test(`${path} 사이드바는 주 헤더 아래부터 화면 끝까지 붙어 있고 목록 스크롤 영역 하나만 세로로 스크롤된다`, async ({ page }) => {
                await gotoStable(page, path)
                const sidebar = page.locator(SLOT.SIDEBAR)
                const sidebarRect = await readRect(sidebar)

                expect(sidebarRect.top).toBe(HEADER_HEIGHT_DESKTOP_PX)
                expect(sidebarRect.bottom).toBe(viewport.height)
                expect(sidebarRect.width).toBe(RAIL_WIDTH_PX)
                expect(await readVerticalScrollers(sidebar, `[data-slot="${SIDEBAR_SCROLL_VIEWPORT_SLOT}"]`)).toEqual([])
                await expect(sidebar.locator(`[data-slot="${SIDEBAR_SCROLL_VIEWPORT_SLOT}"]`)).toHaveCount(1)
            })
        }
    })
}

for (const viewport of BELOW_MD_VIEWPORTS) {
    test.describe(`컴포넌트 문서 모바일 보조 헤더 ${viewport.id}`, () => {
        applyViewport(viewport)

        for (const path of LAYOUT_PATHS) {
            test(`${path} 사이드바를 그리지 않고 보조 헤더는 주 헤더 바로 아래에서 문서와 함께 스크롤된다`, async ({ page }) => {
                await gotoStable(page, path)
                await expect(page.locator(SLOT.SIDEBAR)).toBeHidden()
                const subBar = page.locator(SLOT.SUB_BAR)
                const subBarRect = await readRect(subBar)

                expect(subBarRect.top).toBe(HEADER_HEIGHT_MOBILE_PX)
                expect(subBarRect.height).toBe(SUB_BAR_HEIGHT_PX)
                expect(subBarRect.left).toBe(0)
                expect(subBarRect.right).toBe(viewport.width)

                await appendContentScrollRoom(page)
                expect(await scrollWindowTo(page, STICKY_SCROLL_PROBE_PX)).toBe(STICKY_SCROLL_PROBE_PX)
                expect((await readRect(subBar)).top).toBe(HEADER_HEIGHT_MOBILE_PX - STICKY_SCROLL_PROBE_PX)
                expect((await readRect(page.locator(SLOT.THEME_BAR))).top).toBe(0)
            })
        }
    })
}

for (const viewport of LG_UP_VIEWPORTS) {
    test.describe(`컴포넌트 문서 TOC 레일 ${viewport.id}`, () => {
        applyViewport(viewport)

        test(`${findComponentDocPage('button').path} 오른쪽 ${TOC_RAIL_WIDTH_PX}px 레일이 보조 헤더 아래에서 뷰포트 오른쪽 끝에 붙는다`, async ({
            page,
        }) => {
            await gotoStable(page, findComponentDocPage('button').path)
            const rail = page.locator(SLOT.SCROLLBAR_TOC_RAIL)
            await expect(rail).toHaveCount(1)
            const railRect = await readRect(rail)

            expect(railRect.width).toBe(TOC_RAIL_WIDTH_PX)
            expect(railRect.right).toBe(viewport.width)
            expect(railRect.top).toBe(HEADER_HEIGHT_DESKTOP_PX + SUB_BAR_HEIGHT_PX)
            await expect(rail).toHaveCSS('border-left-width', `${HAIRLINE_WIDTH_PX}px`)
        })
    })
}

for (const viewport of BELOW_LG_VIEWPORTS) {
    test.describe(`컴포넌트 문서 TOC 레일 ${viewport.id}`, () => {
        applyViewport(viewport)

        test(`${findComponentDocPage('button').path} 인디케이터가 숨는 폭에서는 레일을 그리지 않는다`, async ({ page }) => {
            await gotoStable(page, findComponentDocPage('button').path)
            const rail = page.locator(SLOT.SCROLLBAR_TOC_RAIL)
            await expect(rail).toHaveCount(1)
            await expect(rail).toBeHidden()
        })
    })
}

for (const viewport of VIEWPORTS) {
    test.describe(`컴포넌트 개요 ${viewport.id}`, () => {
        applyViewport(viewport)

        test(`${COMPONENTS_PATH} 카테고리 ${COMPONENT_CATEGORIES.length}개와 카드 ${COMPONENT_DOC_COUNT}개를 생성 데이터 순서로 그리고 카드마다 문서 경로를 가리킨다`, async ({
            page,
        }) => {
            await gotoStable(page, COMPONENTS_PATH)
            const categories = page.locator(COMPONENT_DOC_SLOT.CATEGORY)
            const cards = page.locator(COMPONENT_DOC_SLOT.CARD)
            await expect(categories).toHaveCount(COMPONENT_CATEGORIES.length)
            await expect(cards).toHaveCount(COMPONENT_DOC_COUNT)

            expect(await categories.evaluateAll((sections) => sections.map((section) => section.id))).toEqual(
                COMPONENT_CATEGORIES.map(({ id }) => id),
            )
            expect(
                await cards.evaluateAll((links) =>
                    links.map((link) => ({ href: link.getAttribute('href'), name: link.querySelector('h3')?.textContent ?? '' })),
                ),
            ).toEqual(COMPONENT_DOC_PAGES.map((docPage) => ({ href: docPage.path, name: docPage.name })))

            for (const category of COMPONENT_CATEGORIES) {
                await expect(page.locator(`#${category.id} ${COMPONENT_DOC_SLOT.CARD}`)).toHaveCount(
                    COMPONENT_DOC_PAGES.filter((docPage) => docPage.category.id === category.id).length,
                )
            }
        })

        test(`${COMPONENTS_PATH} 카드 격자가 ${OVERVIEW_COLUMN_COUNT_BY_VIEWPORT[viewport.id]}열이고 칸마다 오른쪽 · 아래 선 하나만 두며 바깥 끝 선은 테두리 안쪽에서 잘라 낸다`, async ({
            page,
        }) => {
            await gotoStable(page, COMPONENTS_PATH)
            const grids = page.locator(OVERVIEW_GRID_SELECTOR)
            await expect(grids).toHaveCount(COMPONENT_CATEGORIES.length)

            for (const grid of await grids.all()) {
                await expectClippedCellGrid(grid, OVERVIEW_COLUMN_COUNT_BY_VIEWPORT[viewport.id], HAIRLINE_WIDTH_PX)
            }
        })

        test(`${COMPONENTS_PATH} 카드 격자의 행이 내용 높이와 같아 카드가 세로로 늘어나지 않는다`, async ({ page }) => {
            await gotoStable(page, COMPONENTS_PATH)
            const grids = page.locator(OVERVIEW_GRID_SELECTOR)
            await expect(grids).toHaveCount(COMPONENT_CATEGORIES.length)

            for (const grid of await grids.all()) {
                await expectGridContentFit(grid)
            }
        })
    })
}
