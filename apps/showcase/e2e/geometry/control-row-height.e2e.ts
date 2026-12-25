import { expect, test, type Page } from '@playwright/test'
import { CONTROL_HEIGHT_BAR_PX, CONTROL_HEIGHT_ROW_PX, HAIRLINE_WIDTH_PX, ROUTE_PATH, VIEWPORTS } from '../support/constants'
import { readRect } from '../support/geometry'
import { gotoStable } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const CONTROL_ROWS = [
    {
        path: ROUTE_PATH.PAAS_CONSOLE,
        title: '배포 필터 바',
        heightPx: CONTROL_HEIGHT_BAR_PX,
        locateControls: (page: Page) => ({
            regionCombobox: page.getByRole('combobox', { name: '리전 필터' }),
            environmentSelect: page.getByRole('combobox', { name: '배포 환경 선택' }),
            windowToggleGroup: page.getByRole('radiogroup', { name: '집계 시간 창' }),
            datePicker: page.locator('#deployments [data-slot="date-picker"]'),
            stateMenuButton: page.getByRole('button', { name: '상태 시뮬레이션' }),
            deployButton: page.getByRole('button', { name: '즉시 배포' }),
        }),
    },
    {
        path: ROUTE_PATH.AI_WORKBENCH,
        title: '프롬프트 실행 행',
        heightPx: CONTROL_HEIGHT_ROW_PX,
        locateControls: (page: Page) => ({
            promptInputGroup: page.locator('[data-slot="input-group"]').filter({ has: page.getByLabel('에이전트 실행 프롬프트') }),
            runButton: page.getByRole('button', { name: '실행', exact: true }),
        }),
    },
    {
        path: ROUTE_PATH.WORKSPACE_SETTINGS,
        title: '인증 코드 확인 행',
        heightPx: CONTROL_HEIGHT_ROW_PX,
        locateControls: (page: Page) => ({
            otpInput: page.locator('[data-slot="input-otp"]'),
            verifyButton: page.getByRole('button', { name: '코드 검증', exact: true }),
        }),
    },
    {
        path: ROUTE_PATH.TECH_BLOG,
        title: '아티클 필터 검색 행',
        heightPx: CONTROL_HEIGHT_ROW_PX,
        locateControls: (page: Page) => ({
            tagFilterButton: page.locator('[data-slot="article-filter"]').getByRole('combobox'),
            keywordInput: page.getByRole('search').getByLabel('게시글 검색'),
            searchButton: page.getByRole('search').getByRole('button', { name: '검색', exact: true }),
        }),
    },
    {
        path: ROUTE_PATH.ADMIN_MEMBERS,
        title: '회원 필터 바',
        heightPx: CONTROL_HEIGHT_BAR_PX - HAIRLINE_WIDTH_PX,
        locateControls: (page: Page) => ({
            searchInput: page.getByRole('searchbox', { name: '이름 또는 이메일 검색' }),
            roleSelect: page.getByRole('combobox', { name: '역할' }),
            statusToggleGroup: page.getByRole('radiogroup', { name: '상태' }),
            stateMenuButton: page.getByRole('button', { name: '상태 점검' }),
        }),
    },
    {
        path: ROUTE_PATH.ADMIN_DOCUMENTS,
        title: '문서 필터 바',
        heightPx: CONTROL_HEIGHT_BAR_PX - HAIRLINE_WIDTH_PX,
        locateControls: (page: Page) => ({
            searchInput: page.getByRole('searchbox', { name: '제목 또는 주소 검색' }),
            kindSelect: page.getByRole('combobox', { name: '종류' }),
            visibilityToggleGroup: page.getByRole('radiogroup', { name: '공개 상태' }),
            stateMenuButton: page.getByRole('button', { name: '상태 점검' }),
        }),
    },
] as const

for (const viewport of VIEWPORTS) {
    test.describe(`동일 행 Input 계열과 Button 높이 일치 ${viewport.id}`, () => {
        applyViewport(viewport)

        for (const row of CONTROL_ROWS) {
            test(`${row.path} ${row.title}의 모든 컨트롤 높이가 ${row.heightPx}px 로 일치한다`, async ({ page }) => {
                await gotoStable(page, row.path)

                const controlEntries = Object.entries(row.locateControls(page))
                const measuredEntries = await Promise.all(
                    controlEntries.map(async ([controlName, locator]) => {
                        await expect(locator).toBeVisible()
                        const rect = await readRect(locator)

                        return [controlName, rect.height] as const
                    }),
                )

                const measuredHeights = measuredEntries.map(([, height]) => height)
                expect(Math.max(...measuredHeights) - Math.min(...measuredHeights)).toBe(0)
                expect(Object.fromEntries(measuredEntries)).toEqual(
                    Object.fromEntries(controlEntries.map(([controlName]) => [controlName, row.heightPx])),
                )
            })
        }
    })
}
