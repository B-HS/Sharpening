import { expect, test, type Locator, type Page } from '@playwright/test'
import {
    BREAKPOINT_3XL_PX,
    BREAKPOINT_4XL_PX,
    BREAKPOINT_LG_PX,
    BREAKPOINT_SWEEP_VIEWPORTS,
    BREAKPOINT_XL_PX,
    HAIRLINE_WIDTH_PX,
    LIST_BAR_HEIGHT_PX,
    LIST_ROW_HEIGHT_PX,
    ROUTE_PATH,
    TABLE_HEAD_HEIGHT_PX,
    VIEWPORTS,
} from '../support/constants'
import { gotoStable, waitForLayoutFrames } from '../support/navigation'
import { applyViewport } from '../support/viewport'

type RowGroup = {
    path: string
    title: string
    rowHeightPx: number
    prepare?: (page: Page) => Promise<void>
    locateRows: (page: Page) => Locator
}

const ROW_GROUPS: readonly RowGroup[] = [
    {
        path: ROUTE_PATH.ADMIN_CONSOLE,
        title: '개요 목록',
        rowHeightPx: LIST_ROW_HEIGHT_PX.SINGLE,
        locateRows: (page) => page.locator('section[aria-labelledby^="overview-"] li'),
    },
    {
        path: ROUTE_PATH.ADMIN_MEMBERS,
        title: '회원 표 머리',
        rowHeightPx: TABLE_HEAD_HEIGHT_PX,
        locateRows: (page) => page.locator('thead tr'),
    },
    {
        path: ROUTE_PATH.ADMIN_MEMBERS,
        title: '회원 표',
        rowHeightPx: LIST_ROW_HEIGHT_PX.SINGLE,
        locateRows: (page) => page.locator('tbody tr'),
    },
    {
        path: ROUTE_PATH.ADMIN_MEMBER_DETAIL,
        title: '회원 상세 목록',
        rowHeightPx: LIST_ROW_HEIGHT_PX.SINGLE,
        locateRows: (page) => page.locator('section[aria-labelledby^="member-"] li'),
    },
    {
        path: ROUTE_PATH.ADMIN_MEMBER_DETAIL,
        title: '회원 속성',
        rowHeightPx: LIST_ROW_HEIGHT_PX.PROPERTY,
        locateRows: (page) => page.getByRole('region', { name: '속성', exact: true }).locator('dl > div'),
    },
    {
        path: ROUTE_PATH.ADMIN_MEMBER_DETAIL,
        title: '회원 요청 기록 표',
        rowHeightPx: LIST_ROW_HEIGHT_PX.SINGLE,
        prepare: (page) => page.getByRole('tab', { name: /^요청 기록/ }).click(),
        locateRows: (page) => page.locator('tbody tr'),
    },
    {
        path: ROUTE_PATH.ADMIN_MESSAGES,
        title: '메시지 목록',
        rowHeightPx: LIST_ROW_HEIGHT_PX.DOUBLE,
        locateRows: (page) => page.getByRole('region', { name: '메시지 목록', exact: true }).getByRole('listitem'),
    },
    {
        path: ROUTE_PATH.ADMIN_MESSAGE_DETAIL,
        title: '메시지 첨부 목록',
        rowHeightPx: LIST_ROW_HEIGHT_PX.SINGLE,
        locateRows: (page) => page.getByRole('region', { name: /^첨부/ }).getByRole('listitem'),
    },
    {
        path: ROUTE_PATH.ADMIN_DOCUMENTS,
        title: '문서 표 머리',
        rowHeightPx: TABLE_HEAD_HEIGHT_PX,
        locateRows: (page) => page.locator('thead tr'),
    },
    {
        path: ROUTE_PATH.ADMIN_DOCUMENTS,
        title: '문서 표',
        rowHeightPx: LIST_ROW_HEIGHT_PX.SINGLE,
        locateRows: (page) => page.locator('tbody tr'),
    },
    {
        path: ROUTE_PATH.ADMIN_DOCUMENT_EDITOR,
        title: '문서 속성',
        rowHeightPx: LIST_ROW_HEIGHT_PX.PROPERTY,
        locateRows: (page) => page.getByRole('region', { name: '속성', exact: true }).locator('dl > div'),
    },
    {
        path: ROUTE_PATH.ADMIN_DOCUMENT_EDITOR,
        title: '문서 변경 이력',
        rowHeightPx: LIST_ROW_HEIGHT_PX.SINGLE,
        locateRows: (page) => page.getByRole('region', { name: /^변경 이력/ }).getByRole('listitem'),
    },
]

const SESSIONS_AND_ACCOUNTS = { path: ROUTE_PATH.ADMIN_MEMBER_DETAIL, names: ['활성 세션', '연결된 계정'], minWidthPx: BREAKPOINT_XL_PX } as const

const PAIRED_LISTS = [
    { path: ROUTE_PATH.ADMIN_CONSOLE, names: ['확인할 일', '최근 요청'], minWidthPx: BREAKPOINT_LG_PX },
    { path: ROUTE_PATH.ADMIN_CONSOLE, names: ['서비스별 요청', '한도에 가까운 회원'], minWidthPx: BREAKPOINT_LG_PX },
    { path: ROUTE_PATH.ADMIN_CONSOLE, names: ['최근 가입한 회원', '최근 수정한 문서'], minWidthPx: BREAKPOINT_4XL_PX },
    SESSIONS_AND_ACCOUNTS,
    { path: ROUTE_PATH.ADMIN_MEMBER_DETAIL, names: ['최근 요청', '최근 변경'], minWidthPx: BREAKPOINT_3XL_PX },
] as const

const END_SESSION_BUTTON_NAME = /세션 종료$/

const readListLines = (page: Page, name: string) =>
    page.getByRole('region', { name, exact: true }).evaluate((section) => {
        const toSpan = (element: Element) => {
            const { top, bottom } = element.getBoundingClientRect()

            return { top, bottom }
        }
        const { left, right, top } = section.getBoundingClientRect()

        return {
            left,
            right,
            top,
            rows: [...section.querySelectorAll('li')].map(toSpan),
            foot: section.lastElementChild && toSpan(section.lastElementChild),
        }
    })

for (const viewport of VIEWPORTS) {
    test.describe(`운영 관리 콘솔 행 높이 ${viewport.id}`, () => {
        applyViewport(viewport)

        for (const { path, title, rowHeightPx, prepare, locateRows } of ROW_GROUPS) {
            test(`${path} ${title}의 모든 행이 ${rowHeightPx}px 이다`, async ({ page }) => {
                await gotoStable(page, path)
                await prepare?.(page)
                const rows = locateRows(page).filter({ visible: true })
                await expect(rows.first()).toBeVisible()

                const heights = await rows.evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().height))
                expect([...new Set(heights)]).toEqual([rowHeightPx])
            })
        }
    })
}

for (const viewport of BREAKPOINT_SWEEP_VIEWPORTS) {
    test.describe(`나란한 목록의 가로선 ${viewport.id}`, () => {
        applyViewport(viewport)

        for (const { path, names } of PAIRED_LISTS.filter(({ minWidthPx }) => viewport.width >= minWidthPx)) {
            const [startName, endName] = names

            test(`${path} ${startName} 과 ${endName} 의 머리, 행, 맺음 바가 같은 개수로 한 줄에 놓인다`, async ({ page }) => {
                await gotoStable(page, path)
                const start = await readListLines(page, startName)
                const end = await readListLines(page, endName)

                expect(end.left - start.right).toBe(HAIRLINE_WIDTH_PX)
                expect(start.rows.length).toBeGreaterThan(1)
                expect(start.rows[0].top - start.top).toBe(LIST_BAR_HEIGHT_PX)
                expect(start.foot?.top).toBe(start.rows.at(-1)?.bottom)
                expect({ top: end.top, rows: end.rows, foot: end.foot }).toEqual({ top: start.top, rows: start.rows, foot: start.foot })
            })
        }

        if (viewport.width >= SESSIONS_AND_ACCOUNTS.minWidthPx) {
            test(`${SESSIONS_AND_ACCOUNTS.path} 세션을 종료해 행 개수가 달라져도 남은 행과 맺음 바가 같은 줄에 남는다`, async ({ page }) => {
                await gotoStable(page, SESSIONS_AND_ACCOUNTS.path)
                await page.getByRole('button', { name: END_SESSION_BUTTON_NAME }).last().click()
                await waitForLayoutFrames(page)

                const sessions = await readListLines(page, SESSIONS_AND_ACCOUNTS.names[0])
                const accounts = await readListLines(page, SESSIONS_AND_ACCOUNTS.names[1])

                expect(sessions.rows).toHaveLength(accounts.rows.length - 1)
                expect(sessions.rows).toEqual(accounts.rows.slice(0, sessions.rows.length))
                expect(sessions.foot).toEqual(accounts.foot)
            })
        }
    })
}
