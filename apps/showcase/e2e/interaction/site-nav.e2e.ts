import { expect, test, type Page } from '@playwright/test'
import { BREAKPOINT_MD_PX, COMPONENTS_PATH, E2E_BASE_URL, EXAMPLE_ROUTE_PATHS, ROUTE_PATH, SLOT, VIEWPORT } from '../support/constants'
import { FLOATING_TARGET, openFloatingTarget } from '../support/floating-targets'
import { gotoStable } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const MENU_ITEM_SELECTOR = '[role="menuitem"]'
const MENU_HREFS = [...EXAMPLE_ROUTE_PATHS, ROUTE_PATH.EXAMPLES]
const SECTION_CURRENT_VALUE = 'true'
const PAGE_CURRENT_VALUE = 'page'
const COMPONENTS_CELL_NAME = '컴포넌트'
const EXAMPLES_MENU_LABEL = '페이지 예시'
const NAVIGATION_VIEWPORTS = [VIEWPORT.MOBILE, VIEWPORT.DESKTOP] as const

const EXAMPLE_NAV_LABEL_BY_PATH: Record<(typeof EXAMPLE_ROUTE_PATHS)[number], { index: string; label: string }> = {
    [ROUTE_PATH.PAAS_CONSOLE]: { index: '01', label: 'PaaS 콘솔' },
    [ROUTE_PATH.AI_WORKBENCH]: { index: '02', label: 'AI 워크벤치' },
    [ROUTE_PATH.WORKSPACE_SETTINGS]: { index: '03', label: '워크스페이스 설정' },
    [ROUTE_PATH.MEDIA_STUDIO]: { index: '04', label: '미디어 스튜디오' },
    [ROUTE_PATH.DEVELOPER_PORTAL]: { index: '05', label: '개발자 포털' },
    [ROUTE_PATH.TECH_BLOG]: { index: '06', label: '기술 블로그' },
    [ROUTE_PATH.ADMIN_CONSOLE]: { index: '07', label: '운영 관리' },
    [ROUTE_PATH.MEMO_WORKSPACE]: { index: '08', label: '메모' },
}

const CURRENT_ITEM_CASES = [
    { path: ROUTE_PATH.HOME, currentHref: null },
    { path: ROUTE_PATH.EXAMPLES, currentHref: ROUTE_PATH.EXAMPLES },
    ...EXAMPLE_ROUTE_PATHS.map((path) => ({ path, currentHref: path })),
]

const openExamplesMenu = async (page: Page) => {
    const { trigger, overlay } = await openFloatingTarget(page, FLOATING_TARGET.EXAMPLES_MENU)
    const items = overlay.locator(MENU_ITEM_SELECTOR)
    await expect(items).toHaveCount(MENU_HREFS.length)

    return { trigger, overlay, items }
}

const readMenuItems = (page: Page) =>
    page
        .locator(SLOT.DROPDOWN_MENU_CONTENT)
        .locator(MENU_ITEM_SELECTOR)
        .evaluateAll((items) =>
            items.map((item) => ({
                href: item.getAttribute('href'),
                ariaCurrent: item.getAttribute('aria-current'),
                checkMarkCount: item.querySelectorAll('svg').length,
            })),
        )

for (const viewport of NAVIGATION_VIEWPORTS) {
    test.describe(`헤더 페이지 예시 메뉴 ${viewport.id}`, () => {
        applyViewport(viewport)

        for (const { path, currentHref } of CURRENT_ITEM_CASES) {
            test(`${path} 메뉴가 예시 ${EXAMPLE_ROUTE_PATHS.length}종과 전체 보기를 순서대로 담고 현재 페이지 항목만 aria-current 와 체크 표시를 가진다`, async ({
                page,
            }) => {
                await gotoStable(page, path)
                await openExamplesMenu(page)

                expect(await readMenuItems(page)).toEqual(
                    MENU_HREFS.map((href) => ({
                        href,
                        ariaCurrent: href === currentHref ? PAGE_CURRENT_VALUE : null,
                        checkMarkCount: href === currentHref ? 1 : 0,
                    })),
                )
            })
        }

        for (const path of EXAMPLE_ROUTE_PATHS) {
            test(`${path} 예시 안에서는 메뉴 트리거가 구역 aria-current 를 갖고 768px 이상에서만 현재 예시 번호와 이름을 접근성 이름에 더한다`, async ({
                page,
            }) => {
                await gotoStable(page, path)
                const trigger = FLOATING_TARGET.EXAMPLES_MENU.locateTrigger(page)
                const { index, label } = EXAMPLE_NAV_LABEL_BY_PATH[path]

                await expect(trigger).toHaveAttribute('aria-current', SECTION_CURRENT_VALUE)

                if (viewport.width >= BREAKPOINT_MD_PX) {
                    await expect(trigger).toHaveAccessibleName(new RegExp(`^${EXAMPLES_MENU_LABEL}\\s*${index}\\s*${label}$`))
                    return
                }

                await expect(trigger).toHaveAccessibleName(EXAMPLES_MENU_LABEL)
            })
        }

        test(`${ROUTE_PATH.PAAS_CONSOLE} 메뉴 항목을 클릭하면 그 예시로 이동하고 메뉴가 닫히며 현재 항목이 바뀐다`, async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.PAAS_CONSOLE)
            const { overlay, items } = await openExamplesMenu(page)
            const destination = ROUTE_PATH.TECH_BLOG

            await items.nth(EXAMPLE_ROUTE_PATHS.indexOf(destination)).click()

            await expect(page).toHaveURL(`${E2E_BASE_URL}${destination}`)
            await expect(overlay).toBeHidden()
            await expect(FLOATING_TARGET.EXAMPLES_MENU.locateTrigger(page)).toHaveAttribute('aria-current', SECTION_CURRENT_VALUE)

            await openExamplesMenu(page)
            expect(await readMenuItems(page)).toEqual(
                MENU_HREFS.map((href) => ({
                    href,
                    ariaCurrent: href === destination ? PAGE_CURRENT_VALUE : null,
                    checkMarkCount: href === destination ? 1 : 0,
                })),
            )
        })

        test(`${ROUTE_PATH.TECH_BLOG} 키보드로 전체 보기 항목을 고르면 예시 목록으로 이동한다`, async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.TECH_BLOG)
            const { items } = await openExamplesMenu(page)
            const allExamplesItem = items.last()

            await allExamplesItem.focus()
            await expect(allExamplesItem).toBeFocused()
            await page.keyboard.press('Enter')

            await expect(page).toHaveURL(`${E2E_BASE_URL}${ROUTE_PATH.EXAMPLES}`)
            await expect(page.locator(SLOT.DROPDOWN_MENU_CONTENT)).toHaveCount(0)
            await expect(FLOATING_TARGET.EXAMPLES_MENU.locateTrigger(page)).toHaveAttribute('aria-current', PAGE_CURRENT_VALUE)
        })

        test(`${ROUTE_PATH.EXAMPLES} 컴포넌트 셀을 누르면 컴포넌트 개요로 이동하고 그 셀이 현재 페이지가 된다`, async ({ page }) => {
            await gotoStable(page, ROUTE_PATH.EXAMPLES)
            const componentsCell = page.locator(SLOT.SITE_NAV).getByRole('link', { name: COMPONENTS_CELL_NAME, exact: true })
            await expect(componentsCell).not.toHaveAttribute('aria-current')

            await componentsCell.click()

            await expect(page).toHaveURL(`${E2E_BASE_URL}${COMPONENTS_PATH}`)
            await expect(componentsCell).toHaveAttribute('aria-current', PAGE_CURRENT_VALUE)
            await expect(FLOATING_TARGET.EXAMPLES_MENU.locateTrigger(page)).not.toHaveAttribute('aria-current')
        })
    })
}
