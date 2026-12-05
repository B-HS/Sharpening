import { expect, test, type Locator, type Page } from '@playwright/test'
import { COMPONENT_DOC_SLOT, findComponentDocPage, STAGE_READY_STATE } from '../support/component-docs'
import { SLOT, VIEWPORT } from '../support/constants'
import { gotoStable, waitForLayoutFrames } from '../support/navigation'
import { OVERLAY_OPEN_STATE, waitForAnimationsFinished } from '../support/overlay'
import { applyViewport } from '../support/viewport'

const RIGHT_TO_LEFT = 'rtl'
const LEFT_TO_RIGHT = 'ltr'
const ACCENT_BAR_WIDTH = '4px'
const HAIRLINE_WIDTH = '1px'
const MIRROR_VIEWPORTS = [VIEWPORT.MOBILE, VIEWPORT.DESKTOP] as const
const MENU_ROW_SELECTOR = '[role="menuitemcheckbox"], [role="menuitemradio"], [role="option"]'
const CODE_ISLAND_SELECTOR = 'pre, code, [data-slot^="code-block"]'
const CLOSE_BUTTON_SELECTOR = '[aria-label="닫기"]'
const SHORTCUT_SELECTOR = '[data-slot$="-shortcut"]'
const SONNER_MOBILE_MAX_WIDTH_PX = 600
const MOBILE_TOAST_INLINE_GAP_PX = 16

type InlineAnchor = 'start' | 'end' | 'both'

type InlineGap = { text: string; left: number; right: number; top: number; width: number }

type MirroredPlacement = {
    title: string
    slug: string
    item: string
    container: string | null
    measure: 'box' | 'text'
    isTextEndOnly: boolean
    anchor: InlineAnchor
}

const MIRRORED_PLACEMENTS: readonly MirroredPlacement[] = [
    {
        title: 'CardAction 은 머리글 끝 쪽',
        slug: 'card',
        item: '[data-slot="card-action"]',
        container: '[data-slot="card-header"]',
        measure: 'box',
        isTextEndOnly: false,
        anchor: 'end',
    },
    {
        title: 'NativeSelect 화살표는 끝 쪽',
        slug: 'native-select',
        item: '[data-slot="native-select"] > svg',
        container: '[data-slot="native-select"]',
        measure: 'box',
        isTextEndOnly: false,
        anchor: 'end',
    },
    {
        title: 'ArticleFilter 검색 아이콘은 입력 시작 쪽',
        slug: 'article-filter',
        item: 'form[role="search"] div:has(> input) > svg',
        container: 'form[role="search"] div:has(> input)',
        measure: 'box',
        isTextEndOnly: false,
        anchor: 'start',
    },
    {
        title: 'Attachment 제거 버튼은 칩 끝 쪽',
        slug: 'attachment',
        item: '[data-slot="attachment"] > button',
        container: '[data-slot="attachment"]',
        measure: 'box',
        isTextEndOnly: false,
        anchor: 'end',
    },
    {
        title: 'MessageScroller 이동 버튼은 끝 쪽 아래',
        slug: 'message-scroller',
        item: `${SLOT.MESSAGE_SCROLLER} > button`,
        container: SLOT.MESSAGE_SCROLLER,
        measure: 'box',
        isTextEndOnly: false,
        anchor: 'end',
    },
    {
        title: 'Editor 자리 표시 문구는 시작 쪽 위',
        slug: 'editor',
        item: '[data-slot="editor"] span[aria-hidden="true"].absolute',
        container: null,
        measure: 'box',
        isTextEndOnly: false,
        anchor: 'start',
    },
    {
        title: 'Markdown 목록 항목은 시작 쪽 들여쓰기 안, 체크 항목은 목록 시작선',
        slug: 'markdown',
        item: '[data-slot="markdown"] li',
        container: '[data-slot="markdown"] ul, [data-slot="markdown"] ol',
        measure: 'box',
        isTextEndOnly: false,
        anchor: 'both',
    },
    {
        title: 'DataTable 오른쪽 정렬 열은 줄 끝 쪽',
        slug: 'data-table',
        item: '[data-slot="data-table"] th, [data-slot="data-table"] td',
        container: null,
        measure: 'text',
        isTextEndOnly: true,
        anchor: 'end',
    },
    {
        title: 'Table 숫자 열은 줄 끝 쪽',
        slug: 'table',
        item: '[data-slot="table-head"], [data-slot="table-cell"]',
        container: null,
        measure: 'text',
        isTextEndOnly: true,
        anchor: 'end',
    },
    {
        title: 'Chart 값은 줄 끝 쪽',
        slug: 'chart',
        item: '[data-slot="chart"] span',
        container: null,
        measure: 'text',
        isTextEndOnly: true,
        anchor: 'end',
    },
    {
        title: 'Trace Duration 은 줄 끝 쪽',
        slug: 'trace',
        item: '[data-slot="trace"] span',
        container: null,
        measure: 'text',
        isTextEndOnly: true,
        anchor: 'end',
    },
]

const ACCENT_BAR_SURFACES = [
    { title: 'Alert', slug: 'alert', selector: '[data-slot="alert"]' },
    { title: 'Markdown 인용 · 콜아웃', slug: 'markdown', selector: '[data-slot="markdown"] blockquote' },
] as const

const stagePath = (slug: string) => findComponentDocPage(slug).path

const locateStage = (page: Page) => page.locator(COMPONENT_DOC_SLOT.STAGE)

const gotoStage = async (page: Page, slug: string) => {
    await gotoStable(page, stagePath(slug))
    await expect(locateStage(page)).toHaveAttribute('data-state', STAGE_READY_STATE)
}

const setDirection = async (page: Page, root: Locator, direction: string) => {
    await root.evaluate(
        (element, { nextDirection, islandSelector }) => {
            element.setAttribute('dir', nextDirection)

            for (const child of Array.from(element.querySelectorAll('[dir]'))) {
                if (!child.closest(islandSelector)) {
                    child.setAttribute('dir', nextDirection)
                }
            }
        },
        { nextDirection: direction, islandSelector: CODE_ISLAND_SELECTOR },
    )
    await waitForLayoutFrames(page)
}

const toLogicalGaps = (gaps: readonly InlineGap[], anchor: InlineAnchor, direction: string) =>
    gaps.map((gap) => {
        const start = direction === RIGHT_TO_LEFT ? gap.right : gap.left
        const end = direction === RIGHT_TO_LEFT ? gap.left : gap.right

        return { text: gap.text, top: gap.top, width: gap.width, ...(anchor === 'end' ? {} : { start }), ...(anchor === 'start' ? {} : { end }) }
    })

const expectMirroredGaps = (ltrGaps: readonly InlineGap[], rtlGaps: readonly InlineGap[], anchor: InlineAnchor) =>
    expect(toLogicalGaps(rtlGaps, anchor, RIGHT_TO_LEFT)).toEqual(toLogicalGaps(ltrGaps, anchor, LEFT_TO_RIGHT))

const readPlacementGaps = (root: Locator, placement: MirroredPlacement) =>
    root.evaluate(
        (element, { item, container, measure, isTextEndOnly }) =>
            Array.from(element.querySelectorAll(item))
                .filter((target) => !isTextEndOnly || getComputedStyle(target).textAlign === 'end')
                .filter((target) => target.getBoundingClientRect().width > 0)
                .map((target) => {
                    const frame = isTextEndOnly ? target : container ? target.parentElement?.closest(container) : target.parentElement

                    if (!frame) {
                        throw new Error(`기준 상자를 찾지 못했습니다: ${item}`)
                    }

                    const frameStyle = getComputedStyle(frame)
                    const frameRect = frame.getBoundingClientRect()
                    const range = document.createRange()
                    range.selectNodeContents(target)
                    const rect = measure === 'text' ? range.getBoundingClientRect() : target.getBoundingClientRect()

                    return {
                        text: (target.textContent ?? '').trim(),
                        left: rect.left - frameRect.left - Number.parseFloat(frameStyle.borderLeftWidth),
                        right: frameRect.right - rect.right - Number.parseFloat(frameStyle.borderRightWidth),
                        top: rect.top - frameRect.top,
                        width: rect.width,
                    }
                }),
        { item: placement.item, container: placement.container, measure: placement.measure, isTextEndOnly: placement.isTextEndOnly },
    )

const readInlineEdges = (locator: Locator) =>
    locator.evaluateAll((elements) =>
        elements.map((element) => {
            const style = getComputedStyle(element)

            return {
                borderLeft: [style.borderLeftWidth, style.borderLeftColor],
                borderRight: [style.borderRightWidth, style.borderRightColor],
                padding: [style.paddingLeft, style.paddingRight],
            }
        }),
    )

const mirrorInlineEdges = (edges: Awaited<ReturnType<typeof readInlineEdges>>) =>
    edges.map((edge) => ({ borderLeft: edge.borderRight, borderRight: edge.borderLeft, padding: edge.padding.toReversed() }))

const readControlGaps = (surface: Locator, controlSelector: string) =>
    surface.evaluate((element, selector) => {
        const style = getComputedStyle(element)
        const rect = element.getBoundingClientRect()

        return Array.from(element.querySelectorAll(selector)).map((control) => {
            const controlRect = control.getBoundingClientRect()

            return {
                text: (control.textContent ?? '').trim(),
                left: controlRect.left - rect.left - Number.parseFloat(style.borderLeftWidth),
                right: rect.right - controlRect.right - Number.parseFloat(style.borderRightWidth),
                top: controlRect.top - rect.top,
                width: controlRect.width,
            }
        })
    }, controlSelector)

const readMenuRows = (content: Locator) =>
    content.locator(MENU_ROW_SELECTOR).evaluateAll((rows) =>
        rows.map((row) => {
            const style = getComputedStyle(row)
            const rect = row.getBoundingClientRect()
            const indicator = row.querySelector(':scope > span.absolute')?.getBoundingClientRect()

            return {
                padding: [style.paddingLeft, style.paddingRight],
                indicator: indicator
                    ? {
                          text: (row.textContent ?? '').trim(),
                          left: indicator.left - rect.left,
                          right: rect.right - indicator.right,
                          top: indicator.top - rect.top,
                          width: indicator.width,
                      }
                    : null,
            }
        }),
    )

test.describe('RTL 에서 한쪽에 붙은 배치와 밀린 여백 · 줄 끝 정렬은 LTR 의 거울 위치에 놓인다', () => {
    for (const viewport of MIRROR_VIEWPORTS) {
        test.describe(viewport.id, () => {
            applyViewport(viewport)

            for (const placement of MIRRORED_PLACEMENTS) {
                test(`${stagePath(placement.slug)} ${placement.title}`, async ({ page }) => {
                    await gotoStage(page, placement.slug)
                    const stage = locateStage(page)
                    const ltrGaps = await readPlacementGaps(stage, placement)
                    expect(ltrGaps.length).toBeGreaterThan(0)

                    await setDirection(page, stage, RIGHT_TO_LEFT)
                    expectMirroredGaps(ltrGaps, await readPlacementGaps(stage, placement), placement.anchor)
                })
            }

            for (const surface of ACCENT_BAR_SURFACES) {
                test(`${stagePath(surface.slug)} ${surface.title}의 ${ACCENT_BAR_WIDTH} 강조선은 시작 쪽 변에 있다`, async ({ page }) => {
                    await gotoStage(page, surface.slug)
                    const stage = locateStage(page)
                    const bars = stage.locator(surface.selector)
                    const ltrEdges = await readInlineEdges(bars)
                    expect(ltrEdges.length).toBeGreaterThan(0)
                    expect(new Set(ltrEdges.map((edge) => `${edge.borderLeft[0]}|${edge.borderRight[0]}`))).toEqual(
                        new Set([`${ACCENT_BAR_WIDTH}|${HAIRLINE_WIDTH}`]),
                    )

                    await setDirection(page, stage, RIGHT_TO_LEFT)
                    expect(await readInlineEdges(bars)).toEqual(mirrorInlineEdges(ltrEdges))
                })
            }

            test(`${stagePath('trace')} Trace 깊이 들여쓰기는 시작 쪽 패딩이다`, async ({ page }) => {
                await gotoStage(page, 'trace')
                const stage = locateStage(page)
                const indents = stage.locator('[data-slot="trace"] [style*="padding-inline-start"]')
                const ltrIndents = await readInlineEdges(indents)
                expect(ltrIndents.some((indent) => indent.padding[0] !== '0px')).toBe(true)

                await setDirection(page, stage, RIGHT_TO_LEFT)
                expect((await readInlineEdges(indents)).map((indent) => indent.padding)).toEqual(
                    ltrIndents.map((indent) => indent.padding.toReversed()),
                )
            })
        })
    }
})

const MODAL_SURFACES = [
    {
        title: 'Dialog',
        slug: 'dialog',
        trigger: '프로젝트 이름 변경',
        surface: '[data-slot="dialog-content"]',
        header: '[data-slot="dialog-header"]',
    },
    { title: 'Drawer', slug: 'drawer', trigger: '빌드 로그', surface: '[data-slot="drawer-content"]', header: '[data-slot="drawer-header"]' },
    { title: 'Sheet(side right)', slug: 'sheet', trigger: 'right', surface: '[data-slot="sheet-content"]', header: SLOT.SHEET_HEADER },
] as const

const openModalSurface = async (page: Page, trigger: string, surfaceSelector: string) => {
    await locateStage(page).getByRole('button', { name: trigger, exact: true }).click()
    const surface = page.locator(`${surfaceSelector}[data-state="${OVERLAY_OPEN_STATE}"]`)
    await expect(surface).toBeVisible()
    await waitForAnimationsFinished(surface)

    return surface
}

const showSuccessToast = async (page: Page) => {
    await locateStage(page).getByRole('button', { name: 'success', exact: true }).click()
    const toast = page.locator(SLOT.TOAST).first()
    await expect(toast).toBeVisible()
    await waitForAnimationsFinished(toast)

    return toast
}

const dismissToasts = async (page: Page) => {
    await page.locator(SLOT.TOAST).first().locator(SLOT.TOAST_CLOSE_BUTTON).click()
    await expect(page.locator(SLOT.TOAST)).toHaveCount(0)
}

const readViewportRightGap = (locator: Locator) => locator.evaluate((element) => window.innerWidth - element.getBoundingClientRect().right)

const readViewportInlineGaps = (locator: Locator) =>
    locator.evaluate((element) => {
        const rect = element.getBoundingClientRect()

        return { left: rect.left, right: window.innerWidth - rect.right }
    })

test.describe('문서가 RTL 이면 포털 표면의 닫기 버튼 · 머리글 패딩 · 토스트 강조선이 LTR 의 거울 쪽에 놓인다', () => {
    for (const viewport of MIRROR_VIEWPORTS) {
        test.describe(viewport.id, () => {
            applyViewport(viewport)

            for (const modal of MODAL_SURFACES) {
                test(`${stagePath(modal.slug)} ${modal.title} 닫기 버튼과 머리글 끝 쪽 패딩`, async ({ page }) => {
                    await gotoStage(page, modal.slug)
                    const ltrSurface = await openModalSurface(page, modal.trigger, modal.surface)
                    const ltrClose = await readControlGaps(ltrSurface, CLOSE_BUTTON_SELECTOR)
                    const ltrHeader = await readInlineEdges(ltrSurface.locator(modal.header))
                    expect(ltrClose.length).toBeGreaterThan(0)
                    await page.keyboard.press('Escape')
                    await expect(ltrSurface).toHaveCount(0)

                    await setDirection(page, page.locator('html'), RIGHT_TO_LEFT)
                    const rtlSurface = await openModalSurface(page, modal.trigger, modal.surface)
                    expectMirroredGaps(ltrClose, await readControlGaps(rtlSurface, CLOSE_BUTTON_SELECTOR), 'end')
                    expect((await readInlineEdges(rtlSurface.locator(modal.header))).map((edge) => edge.padding)).toEqual(
                        ltrHeader.map((edge) => edge.padding.toReversed()),
                    )
                })
            }

            test(`${stagePath('toast')} Toaster 토스트의 강조선 · 닫기 버튼 · 패딩은 거울 쪽으로 옮긴다`, async ({ page }) => {
                await gotoStage(page, 'toast')
                const toast = await showSuccessToast(page)
                const ltrEdges = await readInlineEdges(toast)
                const ltrClose = await readControlGaps(toast, SLOT.TOAST_CLOSE_BUTTON)
                expect(ltrEdges[0].borderLeft[0]).toBe(ACCENT_BAR_WIDTH)
                await dismissToasts(page)

                await setDirection(page, page.locator('html'), RIGHT_TO_LEFT)
                const rtlToast = await showSuccessToast(page)
                await expect(rtlToast.locator('xpath=ancestor::ol[1]')).toHaveAttribute('dir', RIGHT_TO_LEFT)
                expect(await readInlineEdges(rtlToast)).toEqual(mirrorInlineEdges(ltrEdges))
                expectMirroredGaps(ltrClose, await readControlGaps(rtlToast, SLOT.TOAST_CLOSE_BUTTON), 'end')
            })
        })
    }

    test.describe(VIEWPORT.DESKTOP.id, () => {
        applyViewport(VIEWPORT.DESKTOP)

        test(`${stagePath('toast')} Toaster 의 화면 쪽(position)은 사용처가 고른 물리 방향 그대로다`, async ({ page }) => {
            await gotoStage(page, 'toast')
            const ltrRightGap = await readViewportRightGap(await showSuccessToast(page))
            await dismissToasts(page)

            await setDirection(page, page.locator('html'), RIGHT_TO_LEFT)
            expect(await readViewportRightGap(await showSuccessToast(page))).toBe(ltrRightGap)
        })
    })

    test.describe(VIEWPORT.MOBILE.id, () => {
        applyViewport(VIEWPORT.MOBILE)

        test(`${stagePath('toast')} ${SONNER_MOBILE_MAX_WIDTH_PX}px 이하 Toaster 토스트의 좌우 여백은 RTL 에서도 LTR 과 같은 양쪽 ${MOBILE_TOAST_INLINE_GAP_PX}px 이다`, async ({
            page,
        }) => {
            await gotoStage(page, 'toast')
            const ltrGaps = await readViewportInlineGaps(await showSuccessToast(page))
            expect(ltrGaps).toEqual({ left: MOBILE_TOAST_INLINE_GAP_PX, right: MOBILE_TOAST_INLINE_GAP_PX })
            await dismissToasts(page)

            await setDirection(page, page.locator('html'), RIGHT_TO_LEFT)
            const rtlToast = await showSuccessToast(page)
            await expect(rtlToast.locator('xpath=ancestor::ol[1]')).toHaveAttribute('dir', RIGHT_TO_LEFT)
            expect(await readViewportInlineGaps(rtlToast)).toEqual(ltrGaps)
        })
    })
})

const MENU_SURFACES = [
    {
        title: 'DropdownMenu 체크 · 라디오 표시',
        slug: 'dropdown-menu',
        open: (stage: Locator) => stage.getByRole('button', { name: '보기 옵션' }),
        content: SLOT.DROPDOWN_MENU_CONTENT,
        indicatorAnchor: 'start',
    },
    {
        title: 'Select 선택 표시',
        slug: 'select',
        open: (stage: Locator) => stage.locator('#select-demo-region'),
        content: SLOT.SELECT_CONTENT,
        indicatorAnchor: 'end',
    },
] as const

const SHORTCUT_SURFACES = [
    {
        title: 'DropdownMenuShortcut',
        slug: 'dropdown-menu',
        open: (stage: Locator) => stage.getByRole('button', { name: '배포 작업' }),
        content: SLOT.DROPDOWN_MENU_CONTENT,
    },
    {
        title: 'MenubarShortcut',
        slug: 'menubar',
        open: (stage: Locator) => stage.getByRole('menuitem', { name: '파일' }),
        content: SLOT.MENUBAR_CONTENT,
    },
] as const

const openMenuSurface = async (page: Page, open: (stage: Locator) => Locator, contentSelector: string) => {
    await open(locateStage(page)).click()
    const content = page.locator(`${contentSelector}[data-state="${OVERLAY_OPEN_STATE}"]`)
    await expect(content).toBeVisible()
    await waitForAnimationsFinished(content)

    return content
}

test.describe('RTL 메뉴 표면의 선택 표시 · 단축키는 행의 거울 쪽에 놓인다', () => {
    applyViewport(VIEWPORT.DESKTOP)

    for (const menu of MENU_SURFACES) {
        test(`${stagePath(menu.slug)} ${menu.title}와 그 자리를 비우는 패딩`, async ({ page }) => {
            await gotoStage(page, menu.slug)
            const content = await openMenuSurface(page, menu.open, menu.content)
            await expect(content).toHaveAttribute('dir', LEFT_TO_RIGHT)
            const ltrRows = await readMenuRows(content)
            const ltrIndicators = ltrRows.flatMap((row) => (row.indicator ? [row.indicator] : []))
            expect(ltrIndicators.length).toBeGreaterThan(0)

            await setDirection(page, content, RIGHT_TO_LEFT)
            const rtlRows = await readMenuRows(content)
            expect(rtlRows.map((row) => row.padding)).toEqual(ltrRows.map((row) => row.padding.toReversed()))
            expectMirroredGaps(
                ltrIndicators,
                rtlRows.flatMap((row) => (row.indicator ? [row.indicator] : [])),
                menu.indicatorAnchor,
            )
        })
    }

    for (const menu of SHORTCUT_SURFACES) {
        test(`${stagePath(menu.slug)} ${menu.title}는 행의 끝 쪽`, async ({ page }) => {
            await gotoStage(page, menu.slug)
            const content = await openMenuSurface(page, menu.open, menu.content)
            const ltrGaps = await readControlGaps(content, SHORTCUT_SELECTOR)
            expect(ltrGaps.length).toBeGreaterThan(0)

            await setDirection(page, content, RIGHT_TO_LEFT)
            expectMirroredGaps(ltrGaps, await readControlGaps(content, SHORTCUT_SELECTOR), 'end')
        })
    }
})

test.describe('순수 CSS 강조선과 표 정렬은 쓰기 방향을 따른다', () => {
    test('.sp-alert · .sp-toast 의 4px 강조선은 시작 쪽 변이고 .sp-table 셀 글은 시작 쪽에 붙는다', async ({ page }) => {
        await gotoStable(page, '/')
        const readSurfaces = (direction: string) =>
            page.evaluate((nextDirection) => {
                const host = document.createElement('div')
                host.setAttribute('dir', nextDirection)
                host.innerHTML =
                    '<div class="sp-alert" data-variant="destructive">알림</div><div class="sp-toast" data-variant="success">토스트</div><table class="sp-table"><tbody><tr><td>서울</td></tr></tbody></table>'
                document.body.append(host)
                const alert = host.querySelector('.sp-alert')
                const toast = host.querySelector('.sp-toast')
                const cell = host.querySelector('td')

                if (!alert || !toast || !cell) {
                    throw new Error('순수 CSS 표면을 만들지 못했습니다')
                }

                const readBorders = (element: Element) => [getComputedStyle(element).borderLeftWidth, getComputedStyle(element).borderRightWidth]
                const range = document.createRange()
                range.selectNodeContents(cell)
                const cellRect = cell.getBoundingClientRect()
                const textRect = range.getBoundingClientRect()
                const result = {
                    alert: readBorders(alert),
                    toast: readBorders(toast),
                    cellText: {
                        text: cell.textContent ?? '',
                        left: textRect.left - cellRect.left,
                        right: cellRect.right - textRect.right,
                        top: textRect.top - cellRect.top,
                        width: textRect.width,
                    },
                }
                host.remove()

                return result
            }, direction)

        const ltr = await readSurfaces(LEFT_TO_RIGHT)
        const rtl = await readSurfaces(RIGHT_TO_LEFT)
        expect(ltr.alert).toEqual([ACCENT_BAR_WIDTH, HAIRLINE_WIDTH])
        expect(ltr.toast).toEqual([ACCENT_BAR_WIDTH, HAIRLINE_WIDTH])
        expect(rtl.alert).toEqual([HAIRLINE_WIDTH, ACCENT_BAR_WIDTH])
        expect(rtl.toast).toEqual([HAIRLINE_WIDTH, ACCENT_BAR_WIDTH])
        expect(ltr.cellText.left).toBeLessThan(ltr.cellText.right)
        expectMirroredGaps([ltr.cellText], [rtl.cellText], 'start')
    })
})
