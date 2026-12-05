import { expect, test, type Locator, type Page } from '@playwright/test'
import { COMPONENT_DOCS } from '../../src/entities/component-doc/component-doc.generated'
import { COMPONENT_CATALOG } from '../../src/entities/component-doc/component-doc.constant'
import { SHOWCASE_LIST } from '../../src/entities/showcase/showcase.constant'
import { COMPONENT_CATEGORIES, COMPONENT_DOC_SLOT } from '../support/component-docs'
import {
    BREAKPOINT_2XL_PX,
    BREAKPOINT_3XL_PX,
    BREAKPOINT_SWEEP_VIEWPORTS,
    COMPONENTS_PATH,
    EXAMPLE_ROUTE_PATHS,
    HAIRLINE_WIDTH_PX,
    ROUTE_PATH,
    SLOT,
    VIEWPORT,
} from '../support/constants'
import { expectClippedCellGrid, expectHairlineGridTiling, readDocumentOverflow, readGridContentFit } from '../support/geometry'
import { gotoStable } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const OK_STATUS = 200
const COMPONENT_CATEGORY_COUNT = 6
const COMPONENT_CATEGORY_HREF_PATTERN = new RegExp(`^${COMPONENTS_PATH}#([a-z-]+)$`)
const COMPONENT_CATEGORY_SELECTOR = 'section[data-slot="component-doc-category"]'
const HOME_SPEC_GRID_SELECTOR = 'main section:first-child dl'
const HOME_COMPONENTS_SECTION_SELECTOR = 'section[aria-labelledby="home-components"]'
const HOME_COMPONENTS_GRID_SELECTOR = `${HOME_COMPONENTS_SECTION_SELECTOR} > ul`
const HOME_DIRECTORY_GRID_SELECTOR = `${HOME_COMPONENTS_SECTION_SELECTOR} ${COMPONENT_CATEGORY_SELECTOR} ul`
const HOME_EXAMPLES_GRID_SELECTOR = 'section[aria-labelledby="home-examples"] > ul'
const PAGE_ROOT_SELECTOR = 'main > div'
const EXAMPLES_GRID_NAME = '페이지 예시 목록'
const EXAMPLE_OPEN_LINK_NAME = '예시 열기'
const EXAMPLE_COVERAGE_SELECTOR = 'section[aria-labelledby="example-coverage-heading"]'
const HOME_DIRECTORY_COLUMN_COUNT = 6
const DIRECTORY_USAGE_PREFIX = '쓰인 예시 '
const DIRECTORY_USAGE_SEPARATOR = ' · '
const DIRECTORY_GLOBAL_USAGE_LABEL = '전역 (모든 페이지)'
const COVERAGE_LEADING_COLUMNS = ['컴포넌트'] as const
const COVERAGE_SUMMARY_COLUMN = '설명'
const COVERAGE_TOTAL_COLUMN = '사용'
const COVERAGE_GLOBAL_BADGE = '전역'
const LAYOUT_UNIT_SCALE = 64

const HOME_ENTRY_LINKS = [
    { name: '페이지 예시', href: ROUTE_PATH.EXAMPLES },
    { name: '컴포넌트 둘러보기', href: COMPONENTS_PATH },
    { name: '전체 컴포넌트', href: COMPONENTS_PATH },
    { name: '전체 예시', href: ROUTE_PATH.EXAMPLES },
] as const

const LANDING_GRIDS = [
    { path: ROUTE_PATH.HOME, title: '시스템 수치 격자', locate: (page: Page) => page.locator(HOME_SPEC_GRID_SELECTOR) },
    { path: ROUTE_PATH.HOME, title: '페이지 예시 격자', locate: (page: Page) => page.locator(HOME_EXAMPLES_GRID_SELECTOR) },
    { path: ROUTE_PATH.EXAMPLES, title: '페이지 예시 목록 격자', locate: (page: Page) => page.getByRole('region', { name: EXAMPLES_GRID_NAME }) },
] as const

const USAGE_LABEL_BY_EXAMPLE_ID = new Map(SHOWCASE_LIST.map((showcase) => [showcase.id, showcase.navLabel]))

const readHrefs = (links: Locator) => links.evaluateAll((elements) => elements.map((element) => element.getAttribute('href') ?? ''))

const readCardGrids = (page: Page, path: string, width: number) => {
    if (path === ROUTE_PATH.EXAMPLES) return [page.getByRole('region', { name: EXAMPLES_GRID_NAME })]
    if (width >= BREAKPOINT_3XL_PX) return [page.locator(HOME_DIRECTORY_GRID_SELECTOR), page.locator(HOME_EXAMPLES_GRID_SELECTOR)]

    return [page.locator(HOME_COMPONENTS_GRID_SELECTOR), page.locator(HOME_EXAMPLES_GRID_SELECTOR)]
}

const expectRoutesRespond = async (page: Page, hrefs: readonly string[]) => {
    for (const href of new Set(hrefs.map((value) => value.split('#')[0]))) {
        expect((await page.request.get(href)).status(), href).toBe(OK_STATUS)
    }
}

for (const viewport of BREAKPOINT_SWEEP_VIEWPORTS) {
    test.describe(`메인과 페이지 예시 목록 기하 ${viewport.id}`, () => {
        applyViewport(viewport)

        for (const path of [ROUTE_PATH.HOME, ROUTE_PATH.EXAMPLES]) {
            test(`${path} 문서가 뷰포트 너비를 0px 도 넘지 않는다`, async ({ page }) => {
                await gotoStable(page, path)

                expect((await readDocumentOverflow(page)).horizontal).toBe(0)
            })

            test(`${path} 카드 격자의 행이 내용 높이와 같아 카드가 세로로 늘어나지 않는다`, async ({ page }) => {
                await gotoStable(page, path)
                const grids = readCardGrids(page, path, viewport.width)

                for (const grid of grids) {
                    expect(await grid.count()).toBeGreaterThan(0)

                    for (const gridItem of await grid.all()) {
                        const fit = await readGridContentFit(gridItem)

                        expect(fit.itemCount).toBeGreaterThan(0)
                        expect(fit.rows.length).toBeGreaterThan(0)
                        expect(fit.rows.map((row) => row.height)).toEqual(fit.rows.map((row) => row.contentHeight))
                        expect(fit.gridHeight).toBe(fit.rowsHeight)
                    }
                }
            })

            test(`${path} 내용이 뷰포트 아래 끝까지 채워 빈 띠가 남지 않는다`, async ({ page }) => {
                await gotoStable(page, path)
                const root = page.locator(PAGE_ROOT_SELECTOR)
                await expect(root).toHaveCount(1)

                const fill = await root.evaluate((element, railSelector) => {
                    const contentBlocks = Array.from(element.children).filter((child) => !child.matches(railSelector))

                    return {
                        blockCount: contentBlocks.length,
                        contentBottom: (contentBlocks.at(-1)?.getBoundingClientRect().bottom ?? 0) + window.scrollY,
                        viewportHeight: window.innerHeight,
                    }
                }, SLOT.GO_TO_TOP_RAIL)

                expect(fill.blockCount).toBeGreaterThan(0)
                expect(fill.contentBottom).toBeGreaterThanOrEqual(fill.viewportHeight)
            })
        }

        for (const grid of LANDING_GRIDS) {
            test(`${grid.path} ${grid.title}는 빈 칸 없이 열을 채우고 카드 사이 선이 ${HAIRLINE_WIDTH_PX}px 한 줄이다`, async ({ page }) => {
                await gotoStable(page, grid.path)
                const gridLocator = grid.locate(page)
                await expect(gridLocator).toHaveCount(1)

                await expectHairlineGridTiling(gridLocator, HAIRLINE_WIDTH_PX)
            })
        }

        if (viewport.width < BREAKPOINT_3XL_PX) {
            test(`${ROUTE_PATH.HOME} 컴포넌트 카테고리 격자는 빈 칸 없이 열을 채우고 카드 사이 선이 ${HAIRLINE_WIDTH_PX}px 한 줄이다`, async ({
                page,
            }) => {
                await gotoStable(page, ROUTE_PATH.HOME)
                const gridLocator = page.locator(HOME_COMPONENTS_GRID_SELECTOR)
                await expect(gridLocator).toHaveCount(1)

                await expectHairlineGridTiling(gridLocator, HAIRLINE_WIDTH_PX)
                await expect(page.locator(`${HOME_COMPONENTS_SECTION_SELECTOR} ${COMPONENT_CATEGORY_SELECTOR}`).first()).toBeHidden()
            })
        } else {
            test(`${ROUTE_PATH.HOME} 넓은 화면에서는 카테고리 카드 대신 ${HOME_DIRECTORY_COLUMN_COUNT}열 칸 격자로 컴포넌트 ${COMPONENT_DOCS.length}종을 모두 보인다`, async ({
                page,
            }) => {
                await gotoStable(page, ROUTE_PATH.HOME)
                await expect(page.locator(HOME_COMPONENTS_GRID_SELECTOR)).toBeHidden()

                const sections = page.locator(`${HOME_COMPONENTS_SECTION_SELECTOR} ${COMPONENT_CATEGORY_SELECTOR}`)
                await expect(sections).toHaveCount(COMPONENT_CATEGORIES.length)
                expect(await sections.evaluateAll((elements) => elements.map((element) => element.getAttribute('id')))).toEqual(
                    COMPONENT_CATEGORIES.map(() => null),
                )

                for (const [index, category] of COMPONENT_CATEGORIES.entries()) {
                    await expect(sections.nth(index).getByRole('heading', { level: 3 })).toContainText(category.title)
                }

                const cards = page.locator(`${HOME_COMPONENTS_SECTION_SELECTOR} ${COMPONENT_DOC_SLOT.CARD}`)
                await expect(cards).toHaveCount(COMPONENT_DOCS.length)
                expect(await readHrefs(cards)).toEqual(COMPONENT_DOCS.map((doc) => `${COMPONENTS_PATH}/${doc.slug}`))
                await expect(cards.getByRole('heading', { level: 4 })).toHaveCount(COMPONENT_DOCS.length)
                expect(await cards.evaluateAll((elements) => elements.map((element) => element.querySelectorAll('p')[1]?.textContent ?? ''))).toEqual(
                    COMPONENT_DOCS.map(
                        (doc) =>
                            `${DIRECTORY_USAGE_PREFIX}${
                                doc.usage.examples.length > 0
                                    ? doc.usage.examples.map((example) => USAGE_LABEL_BY_EXAMPLE_ID.get(example.id)).join(DIRECTORY_USAGE_SEPARATOR)
                                    : DIRECTORY_GLOBAL_USAGE_LABEL
                            }`,
                    ),
                )

                const grids = page.locator(HOME_DIRECTORY_GRID_SELECTOR)
                await expect(grids).toHaveCount(COMPONENT_CATEGORIES.length)

                for (const grid of await grids.all()) {
                    await expectClippedCellGrid(grid, HOME_DIRECTORY_COLUMN_COUNT, HAIRLINE_WIDTH_PX)
                }
            })
        }

        test(`${ROUTE_PATH.EXAMPLES} 컴포넌트 사용 매트릭스는 표 안에서 가로로 넘치지 않고 모든 행이 표 너비를 빈틈 없이 채운다`, async ({
            page,
        }) => {
            await gotoStable(page, ROUTE_PATH.EXAMPLES)
            const table = page.locator(`${EXAMPLE_COVERAGE_SELECTOR} table`)
            await expect(table).toHaveCount(1)

            const coverage = await table.evaluate((element, scale) => {
                const toLayoutUnit = (value: number) => Math.round(value * scale) / scale
                const container = element.parentElement
                const tableRect = element.getBoundingClientRect()

                return {
                    containerOverflow: container ? container.scrollWidth - container.clientWidth : null,
                    table: { left: toLayoutUnit(tableRect.left), right: toLayoutUnit(tableRect.right) },
                    rows: Array.from(element.querySelectorAll('tr'), (row) => {
                        const cells = Array.from(row.children)
                            .map((cell) => cell.getBoundingClientRect())
                            .filter((rect) => rect.width > 0)

                        return {
                            left: toLayoutUnit(Math.min(...cells.map((rect) => rect.left))),
                            right: toLayoutUnit(Math.max(...cells.map((rect) => rect.right))),
                        }
                    }),
                }
            }, LAYOUT_UNIT_SCALE)

            expect(coverage.containerOverflow).toBe(0)
            expect(coverage.rows).toHaveLength(1 + COMPONENT_CATEGORIES.length + COMPONENT_DOCS.length)

            for (const row of coverage.rows) {
                expect(row).toEqual(coverage.table)
            }
        })
    })
}

test.describe(`메인과 페이지 예시 목록 진입 링크 ${VIEWPORT.DESKTOP.id}`, () => {
    applyViewport(VIEWPORT.DESKTOP)

    test(`${ROUTE_PATH.HOME} 진입 버튼과 섹션 링크가 컴포넌트 개요와 페이지 예시 목록을 가리킨다`, async ({ page }) => {
        await gotoStable(page, ROUTE_PATH.HOME)
        const main = page.locator('main')

        for (const link of HOME_ENTRY_LINKS) {
            const entry = main.getByRole('link', { name: link.name, exact: true })
            await expect(entry).toHaveCount(1)
            await expect(entry).toHaveAttribute('href', link.href)
        }

        await expectRoutesRespond(
            page,
            HOME_ENTRY_LINKS.map((link) => link.href),
        )
    })

    test(`${ROUTE_PATH.HOME} 컴포넌트 카테고리 카드가 컴포넌트 개요의 카테고리 구역을 가리킨다`, async ({ page }) => {
        await gotoStable(page, ROUTE_PATH.HOME)
        const categoryLinks = page.locator(HOME_COMPONENTS_GRID_SELECTOR).getByRole('link')
        await expect(categoryLinks).toHaveCount(COMPONENT_CATEGORY_COUNT)

        const hrefs = await readHrefs(categoryLinks)
        const categoryIds = hrefs.map((href) => href.match(COMPONENT_CATEGORY_HREF_PATTERN)?.[1] ?? '')
        expect(categoryIds.filter((id) => id === '')).toEqual([])
        expect(new Set(categoryIds).size).toBe(COMPONENT_CATEGORY_COUNT)

        await gotoStable(page, COMPONENTS_PATH)
        await expect(page.locator(COMPONENT_CATEGORY_SELECTOR)).toHaveCount(COMPONENT_CATEGORY_COUNT)
        expect(await page.locator(COMPONENT_CATEGORY_SELECTOR).evaluateAll((sections) => sections.map((section) => section.id))).toEqual(categoryIds)
    })

    test(`${ROUTE_PATH.HOME} 페이지 예시 카드가 예시 6종을 순서대로 가리킨다`, async ({ page }) => {
        await gotoStable(page, ROUTE_PATH.HOME)
        const exampleLinks = page.locator(HOME_EXAMPLES_GRID_SELECTOR).getByRole('link')
        await expect(exampleLinks).toHaveCount(EXAMPLE_ROUTE_PATHS.length)

        const hrefs = await readHrefs(exampleLinks)
        expect(hrefs).toEqual([...EXAMPLE_ROUTE_PATHS])
        await expectRoutesRespond(page, hrefs)
    })

    test(`${ROUTE_PATH.EXAMPLES} 예시 카드마다 예시 열기 링크 하나가 예시 6종을 순서대로 가리킨다`, async ({ page }) => {
        await gotoStable(page, ROUTE_PATH.EXAMPLES)
        const cards = page.getByRole('region', { name: EXAMPLES_GRID_NAME }).getByRole('article')
        await expect(cards).toHaveCount(EXAMPLE_ROUTE_PATHS.length)

        for (const [index, card] of (await cards.all()).entries()) {
            const openLink = card.getByRole('link', { name: EXAMPLE_OPEN_LINK_NAME, exact: true })
            await expect(openLink).toHaveCount(1)
            await expect(openLink).toHaveAttribute('href', EXAMPLE_ROUTE_PATHS[index])
            await expect(card.getByRole('heading', { level: 2 })).toHaveCount(1)
        }

        await expectRoutesRespond(page, EXAMPLE_ROUTE_PATHS)
    })

    test(`${ROUTE_PATH.EXAMPLES} 컴포넌트 사용 매트릭스의 행 · 열 · 표시가 생성 데이터의 예시별 사용 목록과 같다`, async ({ page }) => {
        await gotoStable(page, ROUTE_PATH.EXAMPLES)
        const matrix = page.locator(EXAMPLE_COVERAGE_SELECTOR)
        await expect(matrix).toHaveCount(1)

        expect(VIEWPORT.DESKTOP.width).toBeLessThan(BREAKPOINT_2XL_PX)
        await expect(matrix.locator('thead th', { hasText: COVERAGE_SUMMARY_COLUMN })).toBeHidden()

        const headers = matrix.getByRole('columnheader')
        await expect(headers).toHaveCount(COVERAGE_LEADING_COLUMNS.length + SHOWCASE_LIST.length + 1)

        for (const [index, column] of COVERAGE_LEADING_COLUMNS.entries()) {
            await expect(headers.nth(index)).toHaveAccessibleName(column)
        }

        for (const [index, showcase] of SHOWCASE_LIST.entries()) {
            await expect(headers.nth(COVERAGE_LEADING_COLUMNS.length + index)).toHaveAccessibleName(
                new RegExp(`^${showcase.index}\\s*${showcase.navLabel}$`),
            )
        }

        await expect(headers.last()).toHaveAccessibleName(COVERAGE_TOTAL_COLUMN)

        const groups = await matrix.locator('tbody tr:has(th[scope="rowgroup"])').evaluateAll((rows) => rows.map((row) => row.textContent ?? ''))
        expect(groups).toEqual(COMPONENT_CATALOG.map((category) => `${category.index}${category.title}${category.docs.length}`))

        const rows = await matrix.locator('tbody tr:has(th[scope="row"])').evaluateAll(
            (elements, exampleCount) =>
                elements.map((row) => {
                    const link = row.querySelector('th a')
                    const cells = Array.from(row.querySelectorAll('td'))

                    return {
                        name: link?.textContent ?? '',
                        href: link?.getAttribute('href') ?? '',
                        badge: row.querySelector('th [data-slot="badge"]')?.textContent ?? null,
                        marks: cells.slice(-1 - exampleCount, -1).map((cell) => cell.querySelector('svg') !== null),
                        total: cells.at(-1)?.textContent ?? '',
                    }
                }),
            SHOWCASE_LIST.length,
        )

        expect(rows).toEqual(
            COMPONENT_DOCS.map((doc) => ({
                name: doc.name,
                href: `${COMPONENTS_PATH}/${doc.slug}`,
                badge: doc.usage.isUsedGlobally ? COVERAGE_GLOBAL_BADGE : null,
                marks: SHOWCASE_LIST.map((showcase) => doc.usage.examples.some((example) => example.id === showcase.id)),
                total: String(doc.usage.examples.length),
            })),
        )
        await expect(matrix.locator('tbody svg')).toHaveCount(COMPONENT_DOCS.reduce((total, doc) => total + doc.usage.examples.length, 0))
    })
})
