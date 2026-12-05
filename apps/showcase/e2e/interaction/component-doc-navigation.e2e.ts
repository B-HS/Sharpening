import { expect, test, type Page } from '@playwright/test'
import {
    COMPONENT_DOC_COUNT,
    COMPONENT_DOC_PAGES,
    COMPONENT_DOC_SLOT,
    findComponentDocPage,
    MOBILE_LIST_TRIGGER_NAME,
    NEXT_CELL_LABEL,
    normalizeComponentSearchText,
    PREVIOUS_CELL_LABEL,
    SIDEBAR_SEARCH_NAME,
} from '../support/component-docs'
import {
    BREAKPOINT_MD_PX,
    BREAKPOINT_SM_PX,
    COMPONENTS_PATH,
    E2E_BASE_URL,
    HEADER_HEIGHT_DESKTOP_PX,
    HEADER_HEIGHT_MOBILE_PX,
    LG_UP_VIEWPORTS,
    ROUTE_PATH,
    SLOT,
    SUB_BAR_HEIGHT_PX,
    VIEWPORT,
} from '../support/constants'
import { readRect } from '../support/geometry'
import { readWindowScroll } from '../support/interaction'
import { gotoStable, waitForLayoutFrames } from '../support/navigation'
import { waitForAnimationsFinished } from '../support/overlay'
import { applyViewport } from '../support/viewport'

const NOT_FOUND_STATUS = 404
const NOT_FOUND_TITLE = '페이지를 찾을 수 없음 | Sharpening'
const NOT_FOUND_HEADING = '페이지를 찾을 수 없습니다'
const NOT_FOUND_DESCRIPTION = '주소가 바뀌었거나 없는 페이지입니다. 메인이나 컴포넌트 개요에서 다시 찾아보세요.'
const NOT_FOUND_LINKS = [
    { name: '메인으로 이동', href: ROUTE_PATH.HOME },
    { name: '컴포넌트 개요', href: COMPONENTS_PATH },
] as const
const NOT_FOUND_PATHS = [`${COMPONENTS_PATH}/does-not-exist`, '/does-not-exist'] as const
const NOT_FOUND_VIEWPORTS = [VIEWPORT.MOBILE, VIEWPORT.DESKTOP] as const

const SEARCH_QUERY = 'Menu'
const SEARCH_MISS_QUERY = 'zzz-없는-컴포넌트'
const CLEAR_SEARCH_NAME = '검색어 지우기'
const RESET_SEARCH_NAME = '검색 초기화'
const EMPTY_SEARCH_TITLE = '일치하는 컴포넌트가 없습니다'
const SEARCH_COUNT_SLOT = '[data-slot="input-group-addon"]'
const EMPTY_SLOT = '[data-slot="empty"]'
const SHEET_CONTENT_SLOT = '[data-slot="sheet-content"]'
const SHEET_HEADER_TITLE = `컴포넌트 ${COMPONENT_DOC_COUNT}`
const ACTIVE_VALUE = 'true'
const PAGE_CURRENT_VALUE = 'page'
const FIRST_PAGE_EDGE_TEXT = '첫 컴포넌트입니다'
const LAST_PAGE_EDGE_TEXT = '마지막 컴포넌트입니다'
const HASH_TARGET_SECTION = 'usage'
const SCROLL_TARGET_VIEWPORTS = [VIEWPORT.MOBILE, VIEWPORT.TABLET, VIEWPORT.DESKTOP, VIEWPORT.QHD] as const
const TOC_VIEWPORTS = [{ id: 'lg-1024x768', width: 1024, height: 768 }, ...LG_UP_VIEWPORTS.filter((viewport) => viewport !== VIEWPORT.UHD)]
const UNSCROLLABLE_VIEWPORT = VIEWPORT.UHD

const FIRST_DOC = COMPONENT_DOC_PAGES[0]
const SECOND_DOC = COMPONENT_DOC_PAGES[1]
const LAST_DOC = COMPONENT_DOC_PAGES[COMPONENT_DOC_PAGES.length - 1]
const SECOND_LAST_DOC = COMPONENT_DOC_PAGES[COMPONENT_DOC_PAGES.length - 2]
const MIDDLE_DOC = findComponentDocPage('dialog')
const SCROLL_DOC = findComponentDocPage('button')

const readChromeBottom = (viewportWidth: number) =>
    viewportWidth < BREAKPOINT_MD_PX ? HEADER_HEIGHT_MOBILE_PX : HEADER_HEIGHT_DESKTOP_PX + SUB_BAR_HEIGHT_PX

const readSidebarItemNames = (page: Page) =>
    page
        .locator(COMPONENT_DOC_SLOT.NAV)
        .locator(SLOT.SIDEBAR_NAV_ITEM)
        .evaluateAll((items) => items.map((item) => item.textContent ?? ''))

const readSectionScrollTarget = (page: Page, sectionId: string) =>
    page.evaluate((id) => {
        const section = document.getElementById(id)
        const scrollPadding = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)

        return {
            sectionTop: (section?.getBoundingClientRect().top ?? Number.NaN) + window.scrollY,
            scrollPadding,
            maxScrollY: document.documentElement.scrollHeight - window.innerHeight,
        }
    }, sectionId)

const expectSectionUnderChrome = async (page: Page, sectionId: string, chromeBottom: number, toScrollY: (exactTarget: number) => number) => {
    const target = await readSectionScrollTarget(page, sectionId)
    expect(target.scrollPadding).toBe(chromeBottom)
    const expectedScrollY = Math.min(toScrollY(target.sectionTop - chromeBottom), target.maxScrollY)

    await expect.poll(async () => (await readWindowScroll(page)).scrollY).toBe(expectedScrollY)
    await waitForLayoutFrames(page)

    if (expectedScrollY < target.maxScrollY) {
        const sectionRect = await readRect(page.locator(`#${sectionId}`))
        return sectionRect.top
    }

    return null
}

test.describe(`컴포넌트 문서 사이드바 검색 ${VIEWPORT.DESKTOP.id}`, () => {
    applyViewport(VIEWPORT.DESKTOP)

    test('이름 일부로 거르면 일치하는 항목만 남고 개수가 바뀌며 지우기 버튼으로 81개로 돌아온다', async ({ page }) => {
        await gotoStable(page, COMPONENTS_PATH)
        const nav = page.locator(COMPONENT_DOC_SLOT.NAV)
        const search = nav.getByRole('searchbox', { name: SIDEBAR_SEARCH_NAME })
        const count = nav.locator(SEARCH_COUNT_SLOT).last()
        await expect(nav.locator(SLOT.SIDEBAR_NAV_ITEM)).toHaveCount(COMPONENT_DOC_COUNT)
        await expect(count).toHaveText(`${COMPONENT_DOC_COUNT}/${COMPONENT_DOC_COUNT}`)
        await expect(nav.getByRole('button', { name: CLEAR_SEARCH_NAME })).toHaveCount(0)

        const expectedNames = COMPONENT_DOC_PAGES.filter(
            (docPage) =>
                normalizeComponentSearchText(docPage.name).includes(normalizeComponentSearchText(SEARCH_QUERY)) ||
                normalizeComponentSearchText(docPage.slug).includes(normalizeComponentSearchText(SEARCH_QUERY)),
        ).map((docPage) => docPage.name)
        expect(expectedNames.length).toBeGreaterThan(1)

        await search.fill(SEARCH_QUERY)
        await expect(nav.locator(SLOT.SIDEBAR_NAV_ITEM)).toHaveCount(expectedNames.length)
        expect(await readSidebarItemNames(page)).toEqual(expectedNames)
        await expect(count).toHaveText(`${expectedNames.length}/${COMPONENT_DOC_COUNT}`)
        await expect(nav.getByRole('group')).toHaveCount(
            new Set(COMPONENT_DOC_PAGES.filter((docPage) => expectedNames.includes(docPage.name)).map((docPage) => docPage.category.id)).size,
        )

        await nav.getByRole('button', { name: CLEAR_SEARCH_NAME }).click()
        await expect(search).toHaveValue('')
        await expect(nav.locator(SLOT.SIDEBAR_NAV_ITEM)).toHaveCount(COMPONENT_DOC_COUNT)
        await expect(count).toHaveText(`${COMPONENT_DOC_COUNT}/${COMPONENT_DOC_COUNT}`)
    })

    test('일치하는 항목이 없으면 빈 상태와 0 개수를 보이고 검색 초기화로 전체 목록이 돌아온다', async ({ page }) => {
        await gotoStable(page, COMPONENTS_PATH)
        const nav = page.locator(COMPONENT_DOC_SLOT.NAV)
        const search = nav.getByRole('searchbox', { name: SIDEBAR_SEARCH_NAME })

        await search.fill(SEARCH_MISS_QUERY)
        await expect(nav.locator(SLOT.SIDEBAR_NAV_ITEM)).toHaveCount(0)
        await expect(nav.locator(EMPTY_SLOT)).toHaveCount(1)
        await expect(nav.locator(EMPTY_SLOT)).toContainText(EMPTY_SEARCH_TITLE)
        await expect(nav.locator(SEARCH_COUNT_SLOT).last()).toHaveText(`0/${COMPONENT_DOC_COUNT}`)

        await nav.getByRole('button', { name: RESET_SEARCH_NAME }).click()
        await expect(search).toHaveValue('')
        await expect(nav.locator(EMPTY_SLOT)).toHaveCount(0)
        await expect(nav.locator(SLOT.SIDEBAR_NAV_ITEM)).toHaveCount(COMPONENT_DOC_COUNT)
    })
})

test.describe(`컴포넌트 문서 현재 항목 ${VIEWPORT.DESKTOP.id}`, () => {
    applyViewport(VIEWPORT.DESKTOP)

    test('개요에서는 현재 항목이 없고 상세 문서에서는 그 문서 항목 하나만 aria-current 와 활성 표시를 가지며 사이드바 이동을 따라간다', async ({
        page,
    }) => {
        const nav = page.locator(COMPONENT_DOC_SLOT.NAV)
        const currentItems = nav.locator(`${SLOT.SIDEBAR_NAV_ITEM}[aria-current="${PAGE_CURRENT_VALUE}"]`)

        await gotoStable(page, COMPONENTS_PATH)
        await expect(nav.locator(SLOT.SIDEBAR_NAV_ITEM)).toHaveCount(COMPONENT_DOC_COUNT)
        await expect(currentItems).toHaveCount(0)

        await gotoStable(page, MIDDLE_DOC.path)
        await expect(currentItems).toHaveCount(1)
        await expect(currentItems).toHaveText(MIDDLE_DOC.name)
        await expect(currentItems).toHaveAttribute('data-active', ACTIVE_VALUE)
        await expect(currentItems).toHaveAttribute('href', MIDDLE_DOC.path)
        await expect(currentItems).toBeInViewport()

        await nav.getByRole('link', { name: SECOND_DOC.name, exact: true }).click()
        await expect(page).toHaveURL(`${E2E_BASE_URL}${SECOND_DOC.path}`)
        await expect(currentItems).toHaveCount(1)
        await expect(currentItems).toHaveText(SECOND_DOC.name)
        await expect(page.locator(COMPONENT_DOC_SLOT.HEAD).getByRole('heading', { level: 1 })).toHaveText(SECOND_DOC.name)
    })
})

test.describe(`컴포넌트 문서 모바일 목록 시트 ${VIEWPORT.MOBILE.id}`, () => {
    applyViewport(VIEWPORT.MOBILE)

    test('보조 헤더 버튼으로 목록 시트를 열면 81개 항목이 보이고 항목을 고르면 그 문서로 이동하며 시트가 닫힌다', async ({ page }) => {
        await gotoStable(page, MIDDLE_DOC.path)
        await expect(page.locator(SLOT.SIDEBAR)).toBeHidden()

        const trigger = page.getByRole('button', { name: MOBILE_LIST_TRIGGER_NAME })
        await trigger.click()
        const sheet = page.locator(SHEET_CONTENT_SLOT)
        await expect(sheet).toBeVisible()
        await waitForAnimationsFinished(sheet)
        await expect(sheet.locator(SLOT.SHEET_HEADER)).toContainText(SHEET_HEADER_TITLE)
        await expect(sheet.locator(SLOT.SIDEBAR_NAV_ITEM)).toHaveCount(COMPONENT_DOC_COUNT)
        await expect(sheet.locator(`${SLOT.SIDEBAR_NAV_ITEM}[aria-current="${PAGE_CURRENT_VALUE}"]`)).toHaveText(MIDDLE_DOC.name)

        await sheet.getByRole('link', { name: SECOND_DOC.name, exact: true }).click()
        await expect(page).toHaveURL(`${E2E_BASE_URL}${SECOND_DOC.path}`)
        await expect(sheet).toBeHidden()
        await expect(page.locator(COMPONENT_DOC_SLOT.HEAD).getByRole('heading', { level: 1 })).toHaveText(SECOND_DOC.name)
    })
})

for (const viewport of [VIEWPORT.MOBILE, VIEWPORT.DESKTOP] as const) {
    test.describe(`컴포넌트 문서 이전 · 다음 이동 ${viewport.id}`, () => {
        applyViewport(viewport)

        test('첫 문서에서는 이전 셀이 비활성이고 다음 셀이 두 번째 문서로 이동한다', async ({ page }) => {
            await gotoStable(page, FIRST_DOC.path)
            const subBar = page.locator(SLOT.SUB_BAR)

            await expect(subBar.getByRole('button', { name: PREVIOUS_CELL_LABEL, exact: true })).toBeDisabled()
            await expect(subBar.getByRole('link', { name: new RegExp(`^${PREVIOUS_CELL_LABEL}`) })).toHaveCount(0)
            const nextLink = subBar.getByRole('link', { name: `${NEXT_CELL_LABEL}: ${SECOND_DOC.name}`, exact: true })
            await expect(nextLink).toHaveAttribute('href', SECOND_DOC.path)

            const pager = page.locator(COMPONENT_DOC_SLOT.PAGER)
            await expect(pager.getByRole('link')).toHaveCount(1)
            await expect(pager.getByRole('link')).toHaveAttribute('href', SECOND_DOC.path)
            await expect(pager).toContainText(FIRST_PAGE_EDGE_TEXT)

            await nextLink.click()
            await expect(page).toHaveURL(`${E2E_BASE_URL}${SECOND_DOC.path}`)
            await expect(page.locator(COMPONENT_DOC_SLOT.HEAD).getByRole('heading', { level: 1 })).toHaveText(SECOND_DOC.name)
            await expect(subBar.getByRole('link', { name: `${PREVIOUS_CELL_LABEL}: ${FIRST_DOC.name}`, exact: true })).toHaveAttribute(
                'href',
                FIRST_DOC.path,
            )
        })

        test('마지막 문서에서는 다음 셀이 비활성이고 이전 셀이 바로 앞 문서로 이동한다', async ({ page }) => {
            await gotoStable(page, LAST_DOC.path)
            const subBar = page.locator(SLOT.SUB_BAR)

            await expect(subBar.getByRole('button', { name: NEXT_CELL_LABEL, exact: true })).toBeDisabled()
            await expect(subBar.getByRole('link', { name: new RegExp(`^${NEXT_CELL_LABEL}`) })).toHaveCount(0)
            const previousLink = subBar.getByRole('link', { name: `${PREVIOUS_CELL_LABEL}: ${SECOND_LAST_DOC.name}`, exact: true })
            await expect(previousLink).toHaveAttribute('href', SECOND_LAST_DOC.path)

            const pager = page.locator(COMPONENT_DOC_SLOT.PAGER)
            await expect(pager.getByRole('link')).toHaveCount(1)
            await expect(pager.getByRole('link')).toHaveAttribute('href', SECOND_LAST_DOC.path)
            await expect(pager).toContainText(LAST_PAGE_EDGE_TEXT)

            await previousLink.click()
            await expect(page).toHaveURL(`${E2E_BASE_URL}${SECOND_LAST_DOC.path}`)
            await expect(page.locator(COMPONENT_DOC_SLOT.HEAD).getByRole('heading', { level: 1 })).toHaveText(SECOND_LAST_DOC.name)
        })

        test('가운데 문서에서는 두 셀과 하단 이동이 모두 이웃 문서를 가리키고 순번이 생성 데이터 순서와 같다', async ({ page }) => {
            await gotoStable(page, MIDDLE_DOC.path)
            const subBar = page.locator(SLOT.SUB_BAR)
            const previousDoc = COMPONENT_DOC_PAGES[MIDDLE_DOC.position - 2]
            const nextDoc = COMPONENT_DOC_PAGES[MIDDLE_DOC.position]

            await expect(subBar.getByRole('button', { name: /컴포넌트$/ })).toHaveCount(0)
            await expect(subBar.getByRole('link', { name: `${PREVIOUS_CELL_LABEL}: ${previousDoc.name}`, exact: true })).toHaveAttribute(
                'href',
                previousDoc.path,
            )
            await expect(subBar.getByRole('link', { name: `${NEXT_CELL_LABEL}: ${nextDoc.name}`, exact: true })).toHaveAttribute('href', nextDoc.path)
            expect(
                await page
                    .locator(COMPONENT_DOC_SLOT.PAGER)
                    .getByRole('link')
                    .evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
            ).toEqual([previousDoc.path, nextDoc.path])

            const position = page.locator(COMPONENT_DOC_SLOT.POSITION)
            if (viewport.width < BREAKPOINT_SM_PX) {
                await expect(position).toBeHidden()
                return
            }

            await expect(position).toBeVisible()
            await expect(position).toHaveText(`${MIDDLE_DOC.position} / ${COMPONENT_DOC_COUNT}`)
        })
    })
}

for (const viewport of SCROLL_TARGET_VIEWPORTS) {
    test.describe(`컴포넌트 문서 섹션 이동 위치 ${viewport.id}`, () => {
        applyViewport(viewport)
        const chromeBottom = readChromeBottom(viewport.width)

        test(`해시가 붙은 주소로 열면 #doc-${HASH_TARGET_SECTION} 섹션 상단이 고정 크롬 아래 y=${chromeBottom} 에 놓인다`, async ({ page }) => {
            await gotoStable(page, `${SCROLL_DOC.path}#doc-${HASH_TARGET_SECTION}`)

            const sectionTop = await expectSectionUnderChrome(page, `doc-${HASH_TARGET_SECTION}`, chromeBottom, Math.round)
            expect(sectionTop).not.toBeNull()
            expect(Math.round(sectionTop ?? Number.NaN)).toBe(chromeBottom)
        })

        test(`문서 섹션 링크를 누르면 각 섹션 상단이 고정 크롬 아래 y=${chromeBottom} 에 놓이고 닿지 못하는 섹션은 문서 끝에서 멈춘다`, async ({
            page,
        }) => {
            await gotoStable(page, SCROLL_DOC.path)
            const links = page.locator(COMPONENT_DOC_SLOT.ANCHORS).getByRole('link')
            await expect(links).toHaveCount(SCROLL_DOC.sections.length)
            const sectionTops: (number | null)[] = []

            for (const section of SCROLL_DOC.sections) {
                await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
                await links.and(page.locator(`[href="#doc-${section}"]`)).click()
                await expect(page).toHaveURL(`${E2E_BASE_URL}${SCROLL_DOC.path}#doc-${section}`)
                sectionTops.push(await expectSectionUnderChrome(page, `doc-${section}`, chromeBottom, Math.round))
            }

            const reachedTops = sectionTops.filter((top) => top !== null)
            expect(reachedTops.length).toBeGreaterThan(1)
            expect(reachedTops.map((top) => Math.round(top))).toEqual(reachedTops.map(() => chromeBottom))
        })
    })
}

for (const viewport of TOC_VIEWPORTS) {
    test.describe(`컴포넌트 문서 ScrollbarToc 이동 위치 ${viewport.id}`, () => {
        applyViewport(viewport)
        const chromeBottom = readChromeBottom(viewport.width)

        test(`인디케이터를 누르면 섹션 상단이 고정 크롬 y=${chromeBottom} 아래 첫 픽셀에 놓이고 닿지 못하는 섹션은 문서 끝에서 멈춘다`, async ({
            page,
        }) => {
            await gotoStable(page, SCROLL_DOC.path)
            const tocSections = SCROLL_DOC.sections.filter((section) => section !== 'preview')
            const items = page.locator(COMPONENT_DOC_SLOT.TOC_ITEM)
            await expect(items).toHaveCount(tocSections.length)
            const sectionTops: (number | null)[] = []

            for (const [index, section] of tocSections.entries()) {
                await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
                await waitForLayoutFrames(page)
                await items.nth(index).click()
                sectionTops.push(await expectSectionUnderChrome(page, `doc-${section}`, chromeBottom, Math.floor))
            }

            const reachedTops = sectionTops.filter((top) => top !== null)
            expect(reachedTops.length).toBeGreaterThan(1)
            expect(reachedTops.filter((top) => top < chromeBottom)).toEqual([])
            expect(reachedTops.map((top) => Math.floor(top))).toEqual(reachedTops.map(() => chromeBottom))
        })
    })
}

test.describe(`컴포넌트 문서 스크롤 없는 화면 ${UNSCROLLABLE_VIEWPORT.id}`, () => {
    applyViewport(UNSCROLLABLE_VIEWPORT)

    test(`${SCROLL_DOC.path} 문서가 한 화면에 들어오면 인디케이터를 그리지 않는다`, async ({ page }) => {
        await gotoStable(page, SCROLL_DOC.path)

        expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)).toBe(0)
        await expect(page.locator(COMPONENT_DOC_SLOT.TOC_ITEM)).toHaveCount(0)
    })
})

for (const viewport of NOT_FOUND_VIEWPORTS) {
    test.describe(`없는 경로의 404 화면 ${viewport.id}`, () => {
        applyViewport(viewport)

        for (const path of NOT_FOUND_PATHS) {
            test(`${path} 404 상태와 한국어 안내, 메인 · 컴포넌트 개요 링크를 보인다`, async ({ page }) => {
                const response = await gotoStable(page, path)
                expect(response?.status()).toBe(NOT_FOUND_STATUS)
                await expect(page).toHaveTitle(NOT_FOUND_TITLE)

                const main = page.locator('main')
                await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
                await expect(main.getByRole('heading', { level: 1, name: NOT_FOUND_HEADING, exact: true })).toBeVisible()
                await expect(main.getByText(NOT_FOUND_DESCRIPTION, { exact: true })).toBeVisible()
                await expect(main.locator(COMPONENT_DOC_SLOT.SHELL)).toHaveCount(0)
                await expect(main.getByRole('link')).toHaveCount(NOT_FOUND_LINKS.length)

                for (const link of NOT_FOUND_LINKS) {
                    await expect(main.getByRole('link', { name: link.name, exact: true })).toHaveAttribute('href', link.href)
                }

                await main.getByRole('link', { name: NOT_FOUND_LINKS[1].name, exact: true }).click()
                await expect(page).toHaveURL(`${E2E_BASE_URL}${COMPONENTS_PATH}`)
                await expect(page.locator(COMPONENT_DOC_SLOT.OVERVIEW)).toHaveCount(1)
            })
        }
    })
}
