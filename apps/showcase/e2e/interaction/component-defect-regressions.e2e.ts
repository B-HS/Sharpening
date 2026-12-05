import { expect, test, type Locator, type Page } from '@playwright/test'
import { COMPONENT_DOC_SLOT, findComponentDocPage, readTokenColor, readVerticallyClippedEllipsisTexts } from '../support/component-docs'
import {
    CONTROL_HEIGHT_COMPACT_PX,
    CONTROL_HEIGHT_ROW_PX,
    HAIRLINE_WIDTH_PX,
    SLOT,
    TOUCH_TARGET_MIN_PX,
    HIT_SCAN_LIMIT_PX,
    SMALL_ICON_BUTTON_MAX_PX,
    VIEWPORT,
} from '../support/constants'
import { FLOATING_COLLISION_PADDING_PX } from '../support/floating-targets'
import { expectTouchHitAreas, readRect, readTouchHitAreas } from '../support/geometry'
import { gotoStable, gotoStableWithPausedClock, waitForLayoutFrames } from '../support/navigation'
import { OVERLAY_OPEN_STATE, waitForAnimationsFinished } from '../support/overlay'
import { raiseToasts } from '../support/toast'
import { applyViewport } from '../support/viewport'

const DISABLED_OPACITY = '0.4'
const TRANSPARENT_COLOR = 'rgba(0, 0, 0, 0)'
const INDETERMINATE_STATE = 'indeterminate'
const CHECKED_STATE = 'checked'
const UNCHECKED_STATE = 'unchecked'
const HIDDEN_DISPLAY = 'none'
const BLOCK_DISPLAY = 'block'
const CHECK_ICON_SELECTOR = 'svg.lucide-check'
const MINUS_ICON_SELECTOR = 'svg.lucide-minus'
const INSIDE_OUTLINE_OFFSET = '-1px'
const SOLID_OUTLINE_STYLE = 'solid'
const ROW_HEIGHT_PX = 32
const TRACE_HEADER_HEIGHT_PX = 28
const BUTTON_GROUP_BORDER_PX = HAIRLINE_WIDTH_PX * 2
const FIELD_STACK_GAP_PX = 12
const QUESTIONNAIRE_LEGEND_GAP_PX = 8
const SHEET_HEADER_CLOSE_RESERVE_PX = '44px'
const PROGRESS_STAGE_TRANSFORM = 'translateX(-40%)'
const CALENDAR_ROW_ROLE = 'row'
const CALENDAR_TAB_STOP_COUNT = 3
const GO_TO_TOP_SCROLL_PX = 400
const BREADCRUMB_ELLIPSIS_SNAPSHOT = '- listitem: 생략됨'
const TOUCHABLE_PAGE_LINK_SELECTOR = '[data-slot="pagination-link"]:not([aria-current="page"]):not([aria-disabled="true"]):not(:disabled)'

const ENVIRONMENT_ROW_COUNT = 4
const SLIDER_THUMB_COUNT = 5
const FIELD_LEGEND_COUNT = 2
const PROGRESS_STAGE_MAX = '5'
const PROGRESS_STAGE_VALUE = '3'
const FLUSH_ELLIPSIS_COUNT = 2
const DIRECTION_TABS_COUNT = 2
const DIRECTION_TRIGGER_COUNT = 3
const CHECKLIST_ITEM_COUNT = 3
const OTP_REPLACED_SLOT_INDEX = 2
const COMBOBOX_ACTIVE_OPTION_INDEX = 2
const DATE_PICKER_CLOCK = new Date('2027-03-15T10:00:00+09:00')
const OTP_FIRST_ENTRY = '123456'
const OTP_REPLACED_THIRD = '129456'
const OTP_REPLACED_AGAIN = '127456'
const HOVER_CARD_MEMBER_TRIGGER_NAME = '김하린'
const SHEET_BAR_TRIGGER_NAME = '탐색 메뉴'
const SHEET_CONTENT_SELECTOR = '[data-slot="sheet-content"]'
const SCROLLBAR_TOC_DEMO_HEADING = '1. 배포 전 점검'
const SCROLLBAR_TOC_DEMO_ON_NAME = '인디케이터 켜기'
const SCROLLBAR_TOC_DEMO_OFF_NAME = '인디케이터 끄기'
const POPOVER_ALIGNED_LEFT = {
    start: (trigger: Awaited<ReturnType<typeof readRect>>) => trigger.left,
    center: (trigger: Awaited<ReturnType<typeof readRect>>, width: number) => trigger.left + trigger.width / 2 - width / 2,
    end: (trigger: Awaited<ReturnType<typeof readRect>>, width: number) => trigger.right - width,
} as const
const EDGE_POPOVER_TRIGGERS = [
    { slug: 'combobox', role: 'combobox', label: '리전 필터', name: /^리전 필터$/ },
    { slug: 'date-picker', role: 'button', label: '감사 로그 기준일', name: /^감사 로그 기준일, / },
] as const
const DEFAULT_TOAST_KIND = 'default'
const TOASTER_ACCENT_TOKEN_BY_KIND = {
    [DEFAULT_TOAST_KIND]: '--sp-primary',
    success: '--sp-success',
    error: '--sp-destructive',
    warning: '--sp-warning',
    info: '--sp-ring',
} as const
const CSS_TOAST_ACCENT_TOKEN_BY_VARIANT = {
    [DEFAULT_TOAST_KIND]: '--sp-primary',
    destructive: '--sp-destructive',
    warning: '--sp-warning',
    success: '--sp-success',
    info: '--sp-ring',
} as const

const docPath = (slug: string) => findComponentDocPage(slug).path

const readTokenColors = async (page: Page, tokenByKey: Readonly<Record<string, string>>) =>
    Object.fromEntries(await Promise.all(Object.entries(tokenByKey).map(async ([key, token]) => [key, await readTokenColor(page, token)])))

const locateStage = (page: Page) => page.locator(COMPONENT_DOC_SLOT.STAGE)

const readOpacity = (locator: Locator) => locator.evaluate((element) => getComputedStyle(element).opacity)

const readOtpValue = (group: Locator) =>
    group.locator('input').evaluateAll((inputs) => inputs.map((input) => (input instanceof HTMLInputElement ? input.value : '')).join(''))

test.describe(`폼 컴포넌트 결함 회귀 ${VIEWPORT.DESKTOP.id}`, () => {
    applyViewport(VIEWPORT.DESKTOP)

    test('Checkbox 부분 선택은 primary 로 채우고 Minus 만 보이며 머리 체크박스로 전체 · 해제 · 부분 상태를 오간다', async ({ page }) => {
        await gotoStable(page, docPath('checkbox'))
        const stage = locateStage(page)
        const selectAll = stage.getByRole('checkbox', { name: '모든 환경 선택' })
        await expect(selectAll).toHaveCount(1)
        await expect(selectAll).toHaveAttribute('data-state', INDETERMINATE_STATE)

        const checkIcon = selectAll.locator(CHECK_ICON_SELECTOR)
        const minusIcon = selectAll.locator(MINUS_ICON_SELECTOR)
        await expect(checkIcon).toHaveCount(1)
        await expect(minusIcon).toHaveCount(1)
        await expect(selectAll).toHaveCSS('background-color', await readTokenColor(page, '--sp-primary'))
        await expect(checkIcon).toHaveCSS('display', HIDDEN_DISPLAY)
        await expect(minusIcon).toHaveCSS('display', BLOCK_DISPLAY)
        await expect(minusIcon).toBeVisible()

        const rows = stage.locator('ul [role="checkbox"]')
        await expect(rows).toHaveCount(ENVIRONMENT_ROW_COUNT)
        await selectAll.click()
        await expect(selectAll).toHaveAttribute('data-state', CHECKED_STATE)
        await expect(rows.and(page.locator(`[data-state="${CHECKED_STATE}"]`))).toHaveCount(ENVIRONMENT_ROW_COUNT)
        await selectAll.click()
        await expect(selectAll).toHaveAttribute('data-state', UNCHECKED_STATE)
        await expect(rows.and(page.locator(`[data-state="${UNCHECKED_STATE}"]`))).toHaveCount(ENVIRONMENT_ROW_COUNT)
        await rows.first().click()
        await expect(selectAll).toHaveAttribute('data-state', INDETERMINATE_STATE)
    })

    test(`ButtonGroup 가로 묶음은 default ${CONTROL_HEIGHT_ROW_PX}px · sm ${CONTROL_HEIGHT_COMPACT_PX}px 이고 안 버튼은 테두리 안쪽 높이를 채운다`, async ({
        page,
    }) => {
        await gotoStable(page, docPath('button-group'))
        const stage = locateStage(page)

        for (const { name, height } of [
            { name: '편집 기록', height: CONTROL_HEIGHT_ROW_PX },
            { name: '문서 관리', height: CONTROL_HEIGHT_COMPACT_PX },
        ]) {
            const group = stage.getByRole('group', { name, exact: true }).first()
            await expect(group).toBeVisible()
            expect((await readRect(group)).height).toBe(height)
            const buttonHeights = await group
                .locator(':scope > [data-slot="button"]')
                .evaluateAll((buttons) => buttons.map((button) => button.getBoundingClientRect().height))
            expect(buttonHeights.length).toBeGreaterThan(1)
            expect(new Set(buttonHeights)).toEqual(new Set([height - BUTTON_GROUP_BORDER_PX]))
        }
    })

    test('InputGroup 안 입력이 aria-invalid 면 묶음 테두리가 destructive 이고 포커스 동안에는 ring 으로 바뀐다', async ({ page }) => {
        await gotoStable(page, docPath('input-group'))
        const input = page.locator('#input-group-demo-domain')
        await expect(input).toHaveAttribute('aria-invalid', 'true')
        const group = input.locator('xpath=ancestor::*[@data-slot="input-group"][1]')
        await expect(group).toHaveCount(1)

        await expect(group).toHaveCSS('border-top-color', await readTokenColor(page, '--sp-destructive'))
        await input.focus()
        await expect(group).toHaveCSS('border-top-color', await readTokenColor(page, '--sp-ring'))
    })

    test('InputOtp 는 채워진 슬롯을 다시 눌러 입력하면 그 자리 숫자를 바꾼다', async ({ page }) => {
        await gotoStable(page, docPath('input-otp'))
        const group = locateStage(page).getByRole('group', { name: '2단계 인증 코드', exact: true })
        await expect(group).toHaveCount(1)
        const slots = group.locator('input')
        await expect(slots).toHaveCount(OTP_FIRST_ENTRY.length)

        await slots.first().click()
        await page.keyboard.type(OTP_FIRST_ENTRY)
        await expect.poll(() => readOtpValue(group)).toBe(OTP_FIRST_ENTRY)

        await slots.nth(OTP_REPLACED_SLOT_INDEX).click()
        await page.keyboard.type(OTP_REPLACED_THIRD[OTP_REPLACED_SLOT_INDEX])
        await expect.poll(() => readOtpValue(group)).toBe(OTP_REPLACED_THIRD)

        await slots.nth(OTP_REPLACED_SLOT_INDEX).click()
        await page.keyboard.type(OTP_REPLACED_AGAIN[OTP_REPLACED_SLOT_INDEX])
        await expect.poll(() => readOtpValue(group)).toBe(OTP_REPLACED_AGAIN)
    })

    test('Select 트리거는 값이 없으면 muted-foreground 글자이고 aria-invalid 면 destructive 테두리다', async ({ page }) => {
        await gotoStable(page, docPath('select'))
        const mutedForeground = await readTokenColor(page, '--sp-muted-foreground')

        await expect(page.locator('#select-demo-region')).toHaveCSS('color', mutedForeground)
        await expect(page.locator('#select-demo-billing-owner')).toHaveCSS('color', mutedForeground)
        await expect(page.getByRole('combobox', { name: '배포 목록 정렬', exact: true })).toHaveCSS(
            'color',
            await readTokenColor(page, '--sp-foreground'),
        )
        await expect(page.locator('#select-demo-billing-owner')).toHaveCSS('border-top-color', await readTokenColor(page, '--sp-destructive'))
    })

    test('NativeSelect 는 aria-invalid 면 destructive 테두리이고 className 폭을 래퍼가 받아 아이콘이 상자 안에 남는다', async ({ page }) => {
        await gotoStable(page, docPath('native-select'))
        const invalidSelect = page.locator('#native-select-demo-billing-owner')
        await expect(invalidSelect).toHaveCount(1)
        await expect(invalidSelect).toHaveCSS('border-top-color', await readTokenColor(page, '--sp-destructive'))

        const wrappers = locateStage(page).locator('[data-slot="native-select"]')
        const placements = await wrappers.evaluateAll((elements) =>
            elements.map((wrapper) => {
                const select = wrapper.querySelector('select')?.getBoundingClientRect()
                const icon = wrapper.querySelector('svg')?.getBoundingClientRect()

                return {
                    isInside: Boolean(select && icon && icon.left >= select.left && icon.right <= select.right),
                    wrapperWidth: wrapper.getBoundingClientRect().width,
                    selectWidth: select?.width ?? 0,
                }
            }),
        )
        expect(placements.length).toBeGreaterThan(1)
        expect(placements.filter((placement) => !placement.isInside || placement.wrapperWidth !== placement.selectWidth)).toEqual([])
    })

    test('Slider 썸마다 보이는 라벨이나 thumbLabels 로 접근성 이름이 있고 범위 슬라이더 루트는 이름을 가진 group 이다', async ({ page }) => {
        await gotoStable(page, docPath('slider'))
        const stage = locateStage(page)
        const thumbs = stage.getByRole('slider')
        await expect(thumbs).toHaveCount(SLIDER_THUMB_COUNT)

        for (const name of ['월간 사용량 상한', '경고 시작', '경고 끝', '노출 보정']) {
            await expect(stage.getByRole('slider', { name, exact: true })).toHaveCount(1)
        }

        await expect(stage.getByRole('group', { name: 'P95 지연 경고 구간', exact: true })).toHaveCount(1)
        const names = await thumbs.evaluateAll((elements) =>
            elements.map((element) => element.getAttribute('aria-label') ?? element.getAttribute('aria-labelledby') ?? ''),
        )
        expect(names.filter((name) => name === '')).toEqual([])
    })

    test('Field 의 legend 아래 간격이 다른 형제 간격과 같은 12px 이다', async ({ page }) => {
        await gotoStable(page, docPath('field'))
        const legends = locateStage(page).locator('[data-slot="field-legend"]')
        await expect(legends).toHaveCount(FIELD_LEGEND_COUNT)

        const gaps = await legends.evaluateAll((elements) =>
            elements.map((legend) => {
                const next = legend.nextElementSibling

                return next ? next.getBoundingClientRect().top - legend.getBoundingClientRect().bottom : Number.NaN
            }),
        )
        expect(gaps).toEqual([FIELD_STACK_GAP_PX, FIELD_STACK_GAP_PX])
    })
})

test.describe(`날짜 · 선택 컴포넌트 결함 회귀 ${VIEWPORT.DESKTOP.id}`, () => {
    applyViewport(VIEWPORT.DESKTOP)

    test('Calendar 격자는 머리글과 주마다 row 이고 탭 정지가 3개이며 화살표 키로 다음 달까지 이동한다', async ({ page }) => {
        await gotoStable(page, docPath('calendar'))
        const calendar = locateStage(page).locator('[data-slot="calendar"]').first()
        const grid = calendar.getByRole('grid')
        await expect(grid).toHaveAccessibleName('2026년 12월 달력')

        const childRoles = await grid.evaluate((element) => Array.from(element.children, (child) => child.getAttribute('role')))
        expect(childRoles.length).toBeGreaterThan(5)
        expect(childRoles.filter((role) => role !== CALENDAR_ROW_ROLE)).toEqual([])

        const tabStops = await calendar
            .locator('button')
            .evaluateAll((buttons) =>
                buttons
                    .filter((button) => button instanceof HTMLButtonElement && button.tabIndex >= 0)
                    .map((button) => button.getAttribute('aria-label') ?? ''),
            )
        expect(tabStops).toEqual(['이전 달', '다음 달', '2026년 12월 18일'])
        expect(tabStops).toHaveLength(CALENDAR_TAB_STOP_COUNT)

        await calendar.getByRole('gridcell', { name: '2026년 12월 18일' }).focus()
        await page.keyboard.press('ArrowDown')
        await page.keyboard.press('ArrowDown')
        await expect(calendar.getByRole('gridcell', { name: '2027년 1월 1일' })).toBeFocused()
        await expect(grid).toHaveAccessibleName('2027년 1월 달력')
    })

    test('값 없는 DatePicker 를 열면 브라우저 시계의 이번 달을 보이고 하이드레이션 경고가 없다', async ({ page }) => {
        const consoleProblems: string[] = []
        page.on('console', (message) => {
            if (message.type() === 'error' || message.type() === 'warning') {
                consoleProblems.push(message.text())
            }
        })
        await page.clock.setFixedTime(DATE_PICKER_CLOCK)
        await gotoStable(page, docPath('date-picker'))

        const trigger = locateStage(page).getByRole('button', { name: '마감일 · sm, 마감일 선택', exact: true })
        await expect(trigger).toHaveCount(1)
        await trigger.click()
        const popover = page.locator(`${SLOT.POPOVER_CONTENT}[data-state="${OVERLAY_OPEN_STATE}"]`)
        await expect(popover).toBeVisible()
        await expect(popover.getByRole('grid')).toHaveAccessibleName('2027년 3월 달력')
        expect(consoleProblems).toEqual([])
    })

    test('DatePicker · Combobox 의 비활성 트리거는 흐리고 눌러도 열리지 않는다', async ({ page }) => {
        for (const { slug, name } of [
            { slug: 'date-picker', name: /^계약 종료일, / },
            { slug: 'combobox', name: '프로덕션 고정 서비스' },
        ]) {
            await gotoStable(page, docPath(slug))
            const trigger = locateStage(page).getByRole(slug === 'combobox' ? 'combobox' : 'button', { name })
            await expect(trigger).toHaveCount(1)
            await expect(trigger).toBeDisabled()
            expect(await readOpacity(trigger)).toBe(DISABLED_OPACITY)
            await trigger.click({ force: true })
            await expect(page.locator(`${SLOT.POPOVER_CONTENT}[data-state="${OVERLAY_OPEN_STATE}"]`)).toHaveCount(0)
        }
    })

    test('Combobox 검색 입력이 combobox 역할로 강조 옵션을 aria-activedescendant 로 알리고 Tab 이 옵션으로 가지 않는다', async ({ page }) => {
        await gotoStable(page, docPath('combobox'))
        const trigger = locateStage(page).getByRole('combobox', { name: '리전 필터', exact: true })
        await trigger.click()
        const popover = page.locator(`${SLOT.POPOVER_CONTENT}[data-state="${OVERLAY_OPEN_STATE}"]`)
        await expect(popover).toBeVisible()
        const search = popover.getByRole('combobox')
        await expect(search).toBeFocused()
        const listboxId = await search.getAttribute('aria-controls')
        expect(listboxId).not.toBeNull()
        await expect(popover.locator(`[id="${listboxId}"]`)).toHaveAttribute('role', 'listbox')
        await expect(search).toHaveAttribute('aria-expanded', 'true')
        await expect(search).toHaveAttribute('aria-autocomplete', 'list')

        await page.keyboard.press('ArrowDown')
        await page.keyboard.press('ArrowDown')
        const options = popover.getByRole('option')
        expect(await options.count()).toBeGreaterThan(COMBOBOX_ACTIVE_OPTION_INDEX)
        await expect(search).toBeFocused()
        await expect(search).toHaveAttribute('aria-activedescendant', (await options.nth(COMBOBOX_ACTIVE_OPTION_INDEX).getAttribute('id')) ?? '')
        expect(
            await options.evaluateAll((elements) => elements.filter((element) => element instanceof HTMLElement && element.tabIndex >= 0).length),
        ).toBe(0)

        await page.keyboard.press('Tab')
        expect(await page.evaluate(() => document.activeElement?.getAttribute('role') ?? '')).not.toBe('option')
    })

    test('Accordion 비활성 항목 트리거는 흐리고 눌러도 펼쳐지지 않으며 화살표 이동에서 빠진다', async ({ page }) => {
        await gotoStable(page, docPath('accordion'))
        const disabledTrigger = locateStage(page).getByRole('button', { name: /보안 스캔 · 소유자 전용/ })
        await expect(disabledTrigger).toHaveCount(1)
        await expect(disabledTrigger).toBeDisabled()
        expect(await readOpacity(disabledTrigger)).toBe(DISABLED_OPACITY)
        await disabledTrigger.click({ force: true })
        await expect(disabledTrigger).toHaveAttribute('aria-expanded', 'false')

        const firstTrigger = locateStage(page).getByRole('button', { name: /빌드 검사/ })
        await firstTrigger.focus()
        await page.keyboard.press('ArrowDown')
        await page.keyboard.press('ArrowDown')
        await expect(locateStage(page).getByRole('button', { name: /차단 이슈/ })).toBeFocused()
        await page.keyboard.press('ArrowDown')
        await expect(firstTrigger).toBeFocused()
    })
})

test.describe(`표시 · 피드백 컴포넌트 결함 회귀 ${VIEWPORT.DESKTOP.id}`, () => {
    applyViewport(VIEWPORT.DESKTOP)

    test('Progress 는 max 를 기준으로 막대를 채우고 같은 max 를 aria-valuemax 로 알린다', async ({ page }) => {
        await gotoStable(page, docPath('progress'))
        const progress = locateStage(page).getByRole('progressbar', { name: '배포 단계 진행률', exact: true })
        await expect(progress).toHaveCount(1)
        await expect(progress).toHaveAttribute('aria-valuemax', PROGRESS_STAGE_MAX)
        await expect(progress).toHaveAttribute('aria-valuenow', PROGRESS_STAGE_VALUE)
        await expect(progress.locator('[data-slot="progress-indicator"]')).toHaveAttribute(
            'style',
            new RegExp(PROGRESS_STAGE_TRANSFORM.replace(/[()]/g, '\\$&')),
        )
    })

    test('Pagination flush 바의 생략 표시는 바 안쪽 높이를 채우고 왼쪽 선 하나를 가진다', async ({ page }) => {
        await gotoStable(page, docPath('pagination'))
        const flush = locateStage(page).locator('[data-slot="pagination"][data-variant="flush"]')
        await expect(flush).toHaveCount(1)
        const ellipses = flush.locator('[data-slot="pagination-ellipsis"]')
        await expect(ellipses).toHaveCount(FLUSH_ELLIPSIS_COUNT)
        const flushRect = await readRect(flush)

        for (const ellipsis of await ellipses.all()) {
            const rect = await readRect(ellipsis)
            expect(rect.top).toBe(flushRect.top)
            expect(rect.height).toBe(flushRect.height)
            await expect(ellipsis).toHaveCSS('border-left-width', `${HAIRLINE_WIDTH_PX}px`)
        }
    })

    test('ToggleGroup 비활성 묶음 항목은 흐리게 그린다', async ({ page }) => {
        await gotoStable(page, docPath('toggle-group'))
        const items = locateStage(page).getByRole('radiogroup', { name: '집계 시간 창 (비활성)', exact: true }).getByRole('radio')
        expect(await items.count()).toBeGreaterThan(1)
        expect(new Set(await items.evaluateAll((elements) => elements.map((element) => getComputedStyle(element).opacity)))).toEqual(
            new Set([DISABLED_OPACITY]),
        )
    })

    test('Trace 머리는 28px, 스팬 행은 32px 이고 스팬 이름의 글자 아래가 잘리지 않는다', async ({ page }) => {
        await gotoStable(page, docPath('trace'))
        const traces = locateStage(page).locator('[data-slot="trace"]')
        expect(await traces.count()).toBeGreaterThan(0)

        for (const trace of await traces.all()) {
            const rows = await trace.evaluate((element) =>
                Array.from(element.children, (row) => ({
                    height: row.getBoundingClientRect().height,
                    clippedNames: Array.from(row.querySelectorAll('.truncate'), (name) => name.scrollHeight - name.clientHeight).filter(
                        (overflow) => overflow > 0,
                    ),
                })),
            )
            expect(rows.length).toBeGreaterThan(1)
            expect(rows[0].height).toBe(TRACE_HEADER_HEIGHT_PX)
            expect(new Set(rows.slice(1).map((row) => row.height))).toEqual(new Set([ROW_HEIGHT_PX]))
            expect(rows.flatMap((row) => row.clippedNames)).toEqual([])
        }
    })

    test('Questionnaire 한 줄 선택지는 정확히 32px 이고 legend 와 첫 선택지가 8px 떨어져 왼쪽이 맞는다', async ({ page }) => {
        await gotoStable(page, docPath('questionnaire'))
        const fieldsets = locateStage(page).locator('[data-slot="questionnaire"]')
        expect(await fieldsets.count()).toBeGreaterThan(1)

        for (const fieldset of await fieldsets.all()) {
            const metrics = await fieldset.evaluate((element) => {
                const legend = element.querySelector('legend')?.getBoundingClientRect()
                const buttons = Array.from(element.querySelectorAll('button'), (button) => button.getBoundingClientRect())

                return {
                    legendBottom: legend?.bottom ?? Number.NaN,
                    legendLeft: legend?.left ?? Number.NaN,
                    heights: buttons.map((rect) => rect.height),
                    firstTop: buttons[0]?.top,
                    firstLeft: buttons[0]?.left,
                }
            })
            expect(metrics.heights.length).toBeGreaterThan(1)
            expect(new Set(metrics.heights)).toEqual(new Set([ROW_HEIGHT_PX]))
            expect((metrics.firstTop ?? Number.NaN) - metrics.legendBottom).toBe(QUESTIONNAIRE_LEGEND_GAP_PX)
            expect(metrics.firstLeft).toBe(metrics.legendLeft)
        }
    })

    test('Direction 의 ltr · rtl fitted 탭은 이웃 탭 사이에 선 하나만 두고 컨테이너 끝과 맞닿는 쪽 선을 지운다', async ({ page }) => {
        await gotoStable(page, docPath('direction'))
        const lists = locateStage(page).locator(SLOT.TABS_LIST)
        await expect(lists).toHaveCount(DIRECTION_TABS_COUNT)

        for (const list of await lists.all()) {
            const triggers = await list.locator(SLOT.TABS_TRIGGER).evaluateAll((elements) =>
                elements
                    .map((element) => {
                        const style = getComputedStyle(element)

                        return {
                            left: element.getBoundingClientRect().left,
                            borderLeft: Number.parseFloat(style.borderLeftWidth),
                            borderRight: Number.parseFloat(style.borderRightWidth),
                        }
                    })
                    .toSorted((first, second) => first.left - second.left),
            )
            expect(triggers).toHaveLength(DIRECTION_TRIGGER_COUNT)
            expect(triggers[0].borderLeft).toBe(0)
            expect(triggers[triggers.length - 1].borderRight).toBe(0)

            for (const [index, trigger] of triggers.slice(1).entries()) {
                expect(triggers[index].borderRight + trigger.borderLeft).toBe(HAIRLINE_WIDTH_PX)
            }
        }
    })

    test('UserCard 통계는 불투명하지 않은 한 줄 칸에 왼쪽 선만 두고 LinkGroup 은 묶음마다 다른 접근성 이름을 가진다', async ({ page }) => {
        await gotoStable(page, docPath('user-card'))
        const stats = locateStage(page).locator('[data-slot="user-card"] dl').first()
        await expect(stats).toHaveCount(1)
        const cells = await stats.evaluate((element) =>
            Array.from(element.children, (cell) => {
                const style = getComputedStyle(cell)

                return {
                    top: cell.getBoundingClientRect().top,
                    width: cell.getBoundingClientRect().width,
                    borderLeft: style.borderLeftWidth,
                    background: style.backgroundColor,
                }
            }),
        )
        expect(cells.length).toBeGreaterThan(1)
        expect(new Set(cells.map((cell) => cell.top)).size).toBe(1)
        expect(new Set(cells.map((cell) => cell.width)).size).toBe(1)
        expect(cells.map((cell) => cell.borderLeft)).toEqual(cells.map((_, index) => (index === 0 ? '0px' : `${HAIRLINE_WIDTH_PX}px`)))
        expect(new Set(cells.map((cell) => cell.background))).toEqual(new Set([TRANSPARENT_COLOR]))

        await gotoStable(page, docPath('link-group'))
        const groupNames = await locateStage(page)
            .locator('[data-slot="link-group"]')
            .evaluateAll((groups) => groups.map((group) => group.getAttribute('aria-label') ?? ''))
        expect(groupNames.length).toBeGreaterThan(1)
        expect(groupNames.filter((name) => name === '')).toEqual([])
        expect(new Set(groupNames).size).toBe(groupNames.length)
    })

    test('Breadcrumb 생략 항목은 접근성 트리에서 읽히는 이름을 가진다', async ({ page }) => {
        await gotoStable(page, docPath('breadcrumb'))
        const ellipsis = locateStage(page).locator('[data-slot="breadcrumb-ellipsis"]')
        await expect(ellipsis).toHaveCount(1)
        await expect(ellipsis).not.toHaveAttribute('aria-hidden', 'true')
        await expect(ellipsis.locator('xpath=ancestor::li[1]')).toMatchAriaSnapshot(BREADCRUMB_ELLIPSIS_SNAPSHOT)
    })

    test('Markdown 체크리스트 항목은 완료 · 미완료 상태를 이름 앞에 읽힌다', async ({ page }) => {
        await gotoStable(page, docPath('markdown'))
        const items = locateStage(page)
            .locator('[data-slot="markdown"] li')
            .filter({ has: page.locator('.sr-only') })
        await expect(items).toHaveCount(CHECKLIST_ITEM_COUNT)
        const prefixes = await items.evaluateAll((elements) => elements.map((element) => element.querySelector('.sr-only')?.textContent ?? ''))
        expect(prefixes).toEqual(['완료: ', '완료: ', '미완료: '])
    })

    test('PostCard 공지 카드 배경은 불투명하다', async ({ page }) => {
        await gotoStable(page, docPath('post-card'))
        const backgrounds = await locateStage(page)
            .locator('[data-slot="post-card"]')
            .evaluateAll((cards) => cards.map((card) => getComputedStyle(card).backgroundColor))
        expect(backgrounds.length).toBeGreaterThan(1)
        expect(backgrounds.filter((color) => color === TRANSPARENT_COLOR || /\/ 0?\.\d+\)$|, 0?\.\d+\)$/.test(color))).toEqual([])
    })

    test('Toaster 의 4px 강조선은 기본 primary, success · error(destructive) · warning · info(ring) 토스트마다 의미 색이다', async ({ page }) => {
        await gotoStableWithPausedClock(page, docPath('toast'))
        const toasts = await raiseToasts(page, Object.keys(TOASTER_ACCENT_TOKEN_BY_KIND))
        const accents = await toasts.evaluateAll(
            (elements, defaultKind) =>
                Object.fromEntries(
                    elements.map((element) => [element.getAttribute('data-type') ?? defaultKind, getComputedStyle(element).borderInlineStartColor]),
                ),
            DEFAULT_TOAST_KIND,
        )

        expect(accents).toEqual(await readTokenColors(page, TOASTER_ACCENT_TOKEN_BY_KIND))
    })

    test('.sp-toast 의 4px 강조선은 data-variant 가 없으면 primary 이고 destructive · warning · success · info(ring) 마다 의미 색이다', async ({
        page,
    }) => {
        await gotoStable(page, docPath('toast'))
        const accents = await page.evaluate(
            ({ variants, defaultVariant }) => {
                const host = document.createElement('div')
                const surfaces = variants.map((variant) => {
                    const surface = document.createElement('div')
                    surface.className = 'sp-toast'

                    if (variant !== defaultVariant) {
                        surface.dataset.variant = variant
                    }

                    host.append(surface)

                    return [variant, surface] as const
                })
                document.body.append(host)
                const result = Object.fromEntries(surfaces.map(([variant, surface]) => [variant, getComputedStyle(surface).borderInlineStartColor]))
                host.remove()

                return result
            },
            { variants: Object.keys(CSS_TOAST_ACCENT_TOKEN_BY_VARIANT), defaultVariant: DEFAULT_TOAST_KIND },
        )

        expect(accents).toEqual(await readTokenColors(page, CSS_TOAST_ACCENT_TOKEN_BY_VARIANT))
    })
})

test.describe(`포커스 · 숨김 결함 회귀 ${VIEWPORT.DESKTOP.id}`, () => {
    applyViewport(VIEWPORT.DESKTOP)

    test('GoToTop 은 숨은 동안 inert 라 Tab 이 버튼에 닿지 않고 영역을 스크롤하면 닿는다', async ({ page }) => {
        await gotoStable(page, docPath('go-to-top'))
        const stage = locateStage(page)
        const region = stage.getByRole('region', { name: '릴리스 노트', exact: true })
        const wrapper = stage.locator('[data-slot="go-to-top"]').first()
        const button = page.locator('button[aria-label="릴리스 노트 맨 위로 이동"]')
        await expect(wrapper).toHaveAttribute('inert', '')

        await region.focus()
        await page.keyboard.press('Tab')
        await expect(button).not.toBeFocused()

        await region.evaluate((element, top) => element.scrollTo({ top, behavior: 'instant' }), GO_TO_TOP_SCROLL_PX)
        await expect(wrapper).not.toHaveAttribute('inert', '')
        await region.focus()
        await page.keyboard.press('Tab')
        await expect(button).toBeFocused()
    })

    test('Editor 편집 영역은 키보드 포커스 때 1px 아웃라인을 안쪽에 그린다', async ({ page }) => {
        await gotoStable(page, docPath('editor'))
        const textbox = locateStage(page).getByRole('textbox', { name: '마크다운 편집기' }).first()
        await textbox.focus()
        await waitForLayoutFrames(page)

        await expect(textbox).toHaveCSS('outline-style', SOLID_OUTLINE_STYLE)
        await expect(textbox).toHaveCSS('outline-width', `${HAIRLINE_WIDTH_PX}px`)
        await expect(textbox).toHaveCSS('outline-offset', INSIDE_OUTLINE_OFFSET)
    })

    test('Sidebar 항목의 키보드 포커스 아웃라인은 항목 안쪽 1px 이다', async ({ page }) => {
        await gotoStable(page, docPath('sidebar'))
        const item = locateStage(page).locator(SLOT.SIDEBAR_NAV_ITEM).first()
        await item.focus()

        await expect(item).toHaveCSS('outline-width', `${HAIRLINE_WIDTH_PX}px`)
        await expect(item).toHaveCSS('outline-offset', INSIDE_OUTLINE_OFFSET)
    })

    test('Sheet 기본 닫기 버튼이 있으면 머리 오른쪽 44px 을 비우고 닫기 버튼을 끈 시트는 그 표시가 없다', async ({ page }) => {
        await gotoStable(page, docPath('sheet'))
        await locateStage(page).getByRole('button', { name: 'right', exact: true }).click()
        const sheet = page.locator(`[data-slot="sheet-content"][data-state="${OVERLAY_OPEN_STATE}"]`)
        await expect(sheet).toBeVisible()
        await waitForAnimationsFinished(sheet)
        await expect(sheet).toHaveAttribute('data-has-close-button', 'true')
        await expect(sheet.locator(SLOT.SHEET_HEADER)).toHaveCSS('padding-right', SHEET_HEADER_CLOSE_RESERVE_PX)
        await page.keyboard.press('Escape')
        await expect(sheet).toHaveCount(0)

        await locateStage(page).getByRole('button', { name: '탐색 메뉴', exact: true }).click()
        await expect(sheet).toBeVisible()
        await expect(sheet).toHaveAttribute('data-has-close-button', 'false')
    })

    test('PopoverContent 는 기본 바깥 패딩이 0 이다', async ({ page }) => {
        await gotoStable(page, docPath('popover'))
        await locateStage(page).getByRole('button', { name: '환경 변수 추가', exact: true }).click()
        const popover = page.locator(`${SLOT.POPOVER_CONTENT}[data-state="${OVERLAY_OPEN_STATE}"]`)
        await expect(popover).toBeVisible()
        await expect(popover).toHaveCSS('padding', '0px')
    })

    test('HoverCardContent 는 기본 바깥 패딩이 0 이라 첫 구역의 아래 선이 표면 테두리 안쪽 좌우 끝에 닿는다', async ({ page }) => {
        await gotoStable(page, docPath('hover-card'))
        await locateStage(page).getByRole('button', { name: HOVER_CARD_MEMBER_TRIGGER_NAME, exact: true }).hover()
        const card = page.locator(`${SLOT.HOVER_CARD_CONTENT}[data-state="${OVERLAY_OPEN_STATE}"]`)
        await expect(card).toBeVisible()
        await waitForAnimationsFinished(card)
        await expect(card).toHaveCSS('padding', '0px')

        const sections = card.locator(':scope > *')
        expect(await sections.count()).toBeGreaterThan(1)
        await expect(sections.first()).toHaveCSS('border-bottom-width', `${HAIRLINE_WIDTH_PX}px`)
        const cardRect = await readRect(card)
        const sectionRect = await readRect(sections.first())

        expect(sectionRect.left).toBe(cardRect.left + HAIRLINE_WIDTH_PX)
        expect(sectionRect.right).toBe(cardRect.right - HAIRLINE_WIDTH_PX)
    })

    test('오버레이 데모의 말줄임 문구(HoverCard 구성원 이름 · 소속, Sheet 바 제목)는 글자 아래가 잘리지 않는다', async ({ page }) => {
        const countEllipsisTexts = (surface: Locator) =>
            surface.evaluate(
                (element) => Array.from(element.querySelectorAll('*')).filter((child) => getComputedStyle(child).textOverflow === 'ellipsis').length,
            )

        await gotoStable(page, docPath('hover-card'))
        await locateStage(page).getByRole('button', { name: HOVER_CARD_MEMBER_TRIGGER_NAME, exact: true }).hover()
        const card = page.locator(`${SLOT.HOVER_CARD_CONTENT}[data-state="${OVERLAY_OPEN_STATE}"]`)
        await expect(card).toBeVisible()
        await waitForAnimationsFinished(card)
        expect(await countEllipsisTexts(card)).toBeGreaterThan(1)
        expect(await readVerticallyClippedEllipsisTexts(card)).toEqual([])

        await gotoStable(page, docPath('sheet'))
        await locateStage(page).getByRole('button', { name: SHEET_BAR_TRIGGER_NAME, exact: true }).click()
        const sheet = page.locator(`${SHEET_CONTENT_SELECTOR}[data-state="${OVERLAY_OPEN_STATE}"]`)
        await expect(sheet).toBeVisible()
        await waitForAnimationsFinished(sheet)
        expect(await countEllipsisTexts(sheet)).toBeGreaterThan(0)
        expect(await readVerticallyClippedEllipsisTexts(sheet)).toEqual([])
    })

    test('ScrollbarToc 데모의 두 번째 인디케이터는 처음에 마운트되지 않고 켤 때만 나타났다가 끄면 사라진다', async ({ page }) => {
        await gotoStable(page, docPath('scrollbar-toc'))
        const toggle = locateStage(page).getByRole('button', { name: SCROLLBAR_TOC_DEMO_ON_NAME, exact: true })
        const demoIndicator = page.locator(COMPONENT_DOC_SLOT.TOC_ITEM, { hasText: SCROLLBAR_TOC_DEMO_HEADING })
        const pageIndicators = page.locator(COMPONENT_DOC_SLOT.TOC_ITEM)

        expect(await pageIndicators.count()).toBeGreaterThan(0)
        await expect(demoIndicator).toHaveCount(0)
        await expect(toggle).toHaveAttribute('aria-pressed', 'false')

        await toggle.click()
        const offToggle = locateStage(page).getByRole('button', { name: SCROLLBAR_TOC_DEMO_OFF_NAME, exact: true })
        await expect(offToggle).toHaveAttribute('aria-pressed', 'true')
        await expect(demoIndicator).toHaveCount(1)

        await offToggle.click()
        await expect(toggle).toHaveAttribute('aria-pressed', 'false')
        await expect(demoIndicator).toHaveCount(0)
    })
})

test.describe(`좁은 화면 결함 회귀 ${VIEWPORT.MOBILE.id}`, () => {
    applyViewport(VIEWPORT.MOBILE)

    test(`ContextMenu 를 화면 아래 오른쪽 끝에서 열어도 표면이 뷰포트 끝에서 ${FLOATING_COLLISION_PADDING_PX}px 안에 놓인다`, async ({ page }) => {
        await gotoStable(page, docPath('context-menu'))
        const rows = locateStage(page).locator(SLOT.CONTEXT_MENU_TRIGGER)
        expect(await rows.count()).toBeGreaterThan(0)
        const lastRow = rows.last()
        await lastRow.evaluate((element) => element.scrollIntoView({ block: 'end', behavior: 'instant' }))
        const rect = await readRect(lastRow)
        await page.mouse.click(rect.right - 1, rect.bottom - 1, { button: 'right' })
        const menu = page.locator(`${SLOT.CONTEXT_MENU_CONTENT}[data-state="${OVERLAY_OPEN_STATE}"]`)
        await expect(menu).toBeVisible()
        await waitForAnimationsFinished(menu)
        const menuRect = await readRect(menu)
        const viewportSize = page.viewportSize()

        expect(menuRect.left).toBeGreaterThanOrEqual(FLOATING_COLLISION_PADDING_PX)
        expect(menuRect.top).toBeGreaterThanOrEqual(FLOATING_COLLISION_PADDING_PX)
        expect((viewportSize?.width ?? 0) - menuRect.right).toBeGreaterThanOrEqual(FLOATING_COLLISION_PADDING_PX)
        expect((viewportSize?.height ?? 0) - menuRect.bottom).toBeGreaterThanOrEqual(FLOATING_COLLISION_PADDING_PX)
    })

    test(`ArticleFilter 태그 팝오버가 화면 왼쪽 끝에서 ${FLOATING_COLLISION_PADDING_PX}px 이상 떨어지고 0건 카테고리 개수는 흐리다`, async ({
        page,
    }) => {
        await gotoStable(page, docPath('article-filter'))
        const stage = locateStage(page)
        await expect(stage.getByRole('button', { name: /보안 공지/ }).getByText('0', { exact: true })).toHaveCSS(
            'color',
            await readTokenColor(page, '--sp-muted-foreground'),
        )

        await stage.getByRole('combobox', { name: '기술 태그', exact: true }).click()
        const popover = page.locator(`${SLOT.POPOVER_CONTENT}[data-state="${OVERLAY_OPEN_STATE}"]`)
        await expect(popover).toBeVisible()
        await waitForAnimationsFinished(popover)
        const popoverRect = await readRect(popover)

        expect(popoverRect.left).toBeGreaterThanOrEqual(FLOATING_COLLISION_PADDING_PX)
        expect((page.viewportSize()?.width ?? 0) - popoverRect.right).toBeGreaterThanOrEqual(FLOATING_COLLISION_PADDING_PX)
    })
    for (const edgeTrigger of EDGE_POPOVER_TRIGGERS) {
        test(`${docPath(edgeTrigger.slug)} 화면 끝 트리거 ${edgeTrigger.label} 의 팝오버가 뷰포트 좌우 끝에서 ${FLOATING_COLLISION_PADDING_PX}px 이상 떨어진다`, async ({
            page,
        }) => {
            await gotoStable(page, docPath(edgeTrigger.slug))
            const trigger = locateStage(page).getByRole(edgeTrigger.role, { name: edgeTrigger.name })
            await expect(trigger).toHaveCount(1)
            await trigger.click()
            const popover = page.locator(`${SLOT.POPOVER_CONTENT}[data-state="${OVERLAY_OPEN_STATE}"]`)
            await expect(popover).toBeVisible()
            await waitForAnimationsFinished(popover)
            const triggerRect = await readRect(trigger)
            const popoverRect = await readRect(popover)
            const viewportWidth = page.viewportSize()?.width ?? 0
            const align = await popover.getAttribute('data-align')
            expect(align === 'start' || align === 'center' || align === 'end').toBe(true)
            const alignedLeft = POPOVER_ALIGNED_LEFT[align === 'start' || align === 'center' ? align : 'end'](triggerRect, popoverRect.width)

            expect(
                alignedLeft < FLOATING_COLLISION_PADDING_PX || alignedLeft + popoverRect.width > viewportWidth - FLOATING_COLLISION_PADDING_PX,
            ).toBe(true)
            expect(popoverRect.left).toBeGreaterThanOrEqual(FLOATING_COLLISION_PADDING_PX)
            expect(viewportWidth - Math.round(popoverRect.right)).toBeGreaterThanOrEqual(FLOATING_COLLISION_PADDING_PX)
        })
    }
})

test.describe(`굵은 포인터 터치 영역 결함 회귀 ${VIEWPORT.MOBILE.id}`, () => {
    applyViewport(VIEWPORT.MOBILE, { hasTouch: true, isMobile: true })

    for (const slug of ['pagination', 'paginator'] as const) {
        test(`${docPath(slug)} 무대의 작은 페이지 링크마다 터치 영역이 ${TOUCH_TARGET_MIN_PX}px 이상이고 이웃과 겹치지 않는다`, async ({ page }) => {
            await gotoStable(page, docPath(slug))
            const links = locateStage(page).locator(TOUCHABLE_PAGE_LINK_SELECTOR)
            const hitAreas = await readTouchHitAreas(links, { maxControlSizePx: SMALL_ICON_BUTTON_MAX_PX, scanLimitPx: HIT_SCAN_LIMIT_PX })

            expect(hitAreas.length).toBeGreaterThan(1)
            expectTouchHitAreas(hitAreas, TOUCH_TARGET_MIN_PX)
        })
    }
})
