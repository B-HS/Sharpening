import { expect, test } from '@playwright/test'
import {
    BAR_ICON_CELL_WIDTH_PX,
    BREAKPOINT_SM_PX,
    CONTROL_HEIGHT_BAR_PX,
    CONTROL_HEIGHT_COMPACT_PX,
    CONTROL_HEIGHT_ROW_PX,
    HAIRLINE_WIDTH_PX,
    SLOT,
    SUB_BAR_HEIGHT_PX,
    VIEWPORT,
    VIEWPORTS,
} from '../support/constants'
import {
    expectFixedHeightRows,
    readDocumentOverflow,
    readHangulMidWordBreaks,
    readOverflowingDescendants,
    readRect,
    readTextLineCount,
} from '../support/geometry'
import { STRUCTURE_RADIUS } from '../support/floating-targets'
import {
    FLOATING_SCROLL_BUTTON_LABELS,
    LIGHTBOX_NEXT_BUTTON_NAME,
    LIGHTBOX_PREVIOUS_BUTTON_NAME,
    listModalTargets,
    MODAL_CLOSE_BUTTON_NAME,
    MODAL_CLOSE_BUTTON_SIZE_PX,
    MODAL_TARGET,
    MODAL_VIEWPORT_MARGIN_PX,
    openModalTarget,
} from '../support/modal-targets'
import { gotoStable } from '../support/navigation'
import { expectInsideViewport, readBorderEdges, readDropShadowOwners, readEscapedControls, readSurfaceStyle } from '../support/overlay'
import { applyViewport } from '../support/viewport'

const UNTRANSFORMED = 'none'
const ABSOLUTE_POSITION = 'absolute'
const SINGLE_LINE = 1
const FOOTER_BUTTON_COUNT = 2
const LIGHTBOX_CLOSE_BUTTON_NAME = '라이트박스 닫기'
const LIGHTBOX_COUNTER_PATTERN = /^\d+ \/ \d+$/
const LIGHTBOX_NAVIGATION_GAP_PX = 12
const INVITE_EMAIL_LABEL = '이메일 주소'
const INVITE_ROLE_LABEL = '접근 권한 역할'
const FOOTER_TARGETS = [
    MODAL_TARGET.INVITE_DIALOG,
    MODAL_TARGET.DELETE_ALERT_DIALOG,
    MODAL_TARGET.COMMENT_DELETE_ALERT_DIALOG,
    MODAL_TARGET.LOG_DELETE_ALERT_DIALOG,
] as const
const LIGHTBOX_TARGETS = [MODAL_TARGET.GALLERY_LIGHTBOX, MODAL_TARGET.LOG_FEED_LIGHTBOX] as const
const FOOTER_BREAKPOINT_VIEWPORTS = [
    { id: `below-sm-${BREAKPOINT_SM_PX - 1}x${VIEWPORT.MOBILE.height}`, width: BREAKPOINT_SM_PX - 1, height: VIEWPORT.MOBILE.height },
    { id: `sm-${BREAKPOINT_SM_PX}x${VIEWPORT.MOBILE.height}`, width: BREAKPOINT_SM_PX, height: VIEWPORT.MOBILE.height },
] as const
const FOOTER_BREAKPOINT_TARGETS = [MODAL_TARGET.INVITE_DIALOG, MODAL_TARGET.DELETE_ALERT_DIALOG] as const

const defineFooterTest = (target: (typeof FOOTER_TARGETS)[number], viewportWidth: number) => {
    const layout = viewportWidth < BREAKPOINT_SM_PX ? '상하로 쌓인다' : '좌우로 놓인다'

    test(`${target.path} ${target.title} 푸터의 액션 버튼이 ${layout}`, async ({ page }) => {
        await gotoStable(page, target.path)
        const { overlay } = await openModalTarget(page, target)
        const buttons = target.locateFooter(overlay).getByRole('button')
        await expect(buttons).toHaveCount(FOOTER_BUTTON_COUNT)

        const cancelRect = await readRect(buttons.first())
        const actionRect = await readRect(buttons.last())
        expect(cancelRect.height).toBe(CONTROL_HEIGHT_COMPACT_PX)
        expect(actionRect.height).toBe(CONTROL_HEIGHT_COMPACT_PX)

        if (viewportWidth < BREAKPOINT_SM_PX) {
            expect(actionRect.left).toBe(cancelRect.left)
            expect(actionRect.right).toBe(cancelRect.right)
            expect(cancelRect.top).toBeGreaterThanOrEqual(actionRect.bottom)
            return
        }

        expect(actionRect.top).toBe(cancelRect.top)
        expect(actionRect.left).toBeGreaterThanOrEqual(cancelRect.right)
    })
}

for (const viewport of VIEWPORTS) {
    test.describe(`열린 모달 오버레이 기하 ${viewport.id}`, () => {
        applyViewport(viewport)

        for (const target of listModalTargets(viewport)) {
            test(`${target.path} ${target.title} 는 뷰포트 안에 있고 내용이 표면 밖으로 나가지 않는다`, async ({ page }) => {
                await gotoStable(page, target.path)
                const { overlay } = await openModalTarget(page, target)

                const fit = await expectInsideViewport(overlay)
                expect(fit.contentOverflow).toEqual({ horizontal: 0, vertical: 0 })

                const controls = await readEscapedControls(overlay)
                expect(controls.controlCount).toBeGreaterThan(0)
                expect(controls.escaped).toEqual([])
                expect(await readOverflowingDescendants(overlay)).toEqual([])
                expect((await readDocumentOverflow(page)).horizontal).toBe(0)
            })

            test(`${target.path} ${target.title} 의 문구가 한글 단어 중간에서 줄바꿈되지 않는다`, async ({ page }) => {
                await gotoStable(page, target.path)
                const { overlay } = await openModalTarget(page, target)

                expect(await readHangulMidWordBreaks(overlay)).toEqual([])
            })

            test(`${target.path} ${target.title} 는 구조 반경 0, 1px 선, 표면 한 곳의 그림자만 가진다`, async ({ page }) => {
                await gotoStable(page, target.path)
                const { overlay } = await openModalTarget(page, target)

                const surface = await readSurfaceStyle(overlay)
                expect(surface.radii).toEqual([STRUCTURE_RADIUS, STRUCTURE_RADIUS, STRUCTURE_RADIUS, STRUCTURE_RADIUS])
                expect(surface.borderWidths).toEqual(target.borderWidths)

                const borderEdges = await readBorderEdges(overlay)
                expect(borderEdges.length).toBeGreaterThan(0)
                expect(borderEdges.filter((edge) => edge.width !== HAIRLINE_WIDTH_PX)).toEqual(target.thickBorderEdges)

                await expect
                    .poll(async () =>
                        (await readDropShadowOwners(page)).filter((owner) => !FLOATING_SCROLL_BUTTON_LABELS.includes(owner.label ?? '')),
                    )
                    .toEqual([{ slot: target.surfaceSlot, label: null }])
            })
        }

        for (const target of listModalTargets(viewport)) {
            const closeButtonInset = target.closeButtonInset

            if (closeButtonInset === null) {
                continue
            }

            test(`${target.path} ${target.title} 의 닫기 버튼이 표면 오른쪽 위 모서리 안쪽에 놓인다`, async ({ page }) => {
                await gotoStable(page, target.path)
                const { overlay } = await openModalTarget(page, target)
                const closeButton = overlay.getByRole('button', { name: MODAL_CLOSE_BUTTON_NAME, exact: true })
                await expect(closeButton).toHaveCount(1)
                await expect(closeButton).toHaveCSS('position', ABSOLUTE_POSITION)

                const overlayRect = await readRect(overlay)
                const closeRect = await readRect(closeButton)
                expect({ width: closeRect.width, height: closeRect.height }).toEqual({
                    width: MODAL_CLOSE_BUTTON_SIZE_PX,
                    height: MODAL_CLOSE_BUTTON_SIZE_PX,
                })
                expect(closeRect.top - overlayRect.top).toBe(target.borderWidths.top + closeButtonInset.top)
                expect(overlayRect.right - closeRect.right).toBe(target.borderWidths.right + closeButtonInset.right)
            })
        }

        for (const target of listModalTargets(viewport)) {
            const maxWidthPx = target.centeredMaxWidthPx

            if (maxWidthPx === null) {
                continue
            }

            test(`${target.path} ${target.title} 는 변환 없이 좌우 여백이 같은 가운데에 놓인다`, async ({ page }) => {
                await gotoStable(page, target.path)
                const { overlay } = await openModalTarget(page, target)

                const surface = await readSurfaceStyle(overlay)
                expect({ translate: surface.translate, transform: surface.transform }).toEqual({ translate: UNTRANSFORMED, transform: UNTRANSFORMED })

                const overlayRect = await readRect(overlay)
                expect(overlayRect.width).toBe(Math.min(viewport.width - MODAL_VIEWPORT_MARGIN_PX * 2, maxWidthPx))
                expect(overlayRect.left).toBe((viewport.width - overlayRect.width) / 2)
                expect(overlayRect.top).toBeGreaterThanOrEqual(MODAL_VIEWPORT_MARGIN_PX)
                expect(viewport.height - overlayRect.bottom).toBeGreaterThanOrEqual(MODAL_VIEWPORT_MARGIN_PX)
            })
        }

        test(`${MODAL_TARGET.INVITE_DIALOG.path} ${MODAL_TARGET.INVITE_DIALOG.title} 안의 입력 컨트롤과 푸터 버튼 높이가 각각 일치한다`, async ({
            page,
        }) => {
            await gotoStable(page, MODAL_TARGET.INVITE_DIALOG.path)
            const { overlay } = await openModalTarget(page, MODAL_TARGET.INVITE_DIALOG)
            const fieldControls = [overlay.getByLabel(INVITE_EMAIL_LABEL), overlay.getByLabel(INVITE_ROLE_LABEL)]
            const footerButtons = MODAL_TARGET.INVITE_DIALOG.locateFooter(overlay).getByRole('button')
            await expect(footerButtons).toHaveCount(FOOTER_BUTTON_COUNT)

            const fieldHeights = await Promise.all(
                fieldControls.map(async (control) => {
                    await expect(control).toHaveCount(1)

                    return (await readRect(control)).height
                }),
            )
            const footerHeights = await Promise.all((await footerButtons.all()).map(async (button) => (await readRect(button)).height))

            expect(fieldHeights).toEqual([CONTROL_HEIGHT_ROW_PX, CONTROL_HEIGHT_ROW_PX])
            expect(footerHeights).toEqual([CONTROL_HEIGHT_COMPACT_PX, CONTROL_HEIGHT_COMPACT_PX])
        })

        test(`${MODAL_TARGET.COMMAND_PALETTE.path} ${MODAL_TARGET.COMMAND_PALETTE.title} 의 항목 행 높이가 단축키 유무와 관계없이 ${CONTROL_HEIGHT_COMPACT_PX}px 로 같다`, async ({
            page,
        }) => {
            await gotoStable(page, MODAL_TARGET.COMMAND_PALETTE.path)
            const { overlay } = await openModalTarget(page, MODAL_TARGET.COMMAND_PALETTE)

            await expectFixedHeightRows(overlay, overlay.getByRole('option'), CONTROL_HEIGHT_COMPACT_PX)
        })

        for (const target of FOOTER_TARGETS) {
            defineFooterTest(target, viewport.width)
        }

        for (const target of LIGHTBOX_TARGETS) {
            test(`${target.path} ${target.title} 헤더의 카운터와 캡션이 한 줄이다`, async ({ page }) => {
                await gotoStable(page, target.path)
                const { overlay } = await openModalTarget(page, target)
                const header = overlay.getByRole('button', { name: LIGHTBOX_CLOSE_BUTTON_NAME }).locator('xpath=..')
                const counter = header.getByText(LIGHTBOX_COUNTER_PATTERN)
                const caption = counter.locator('xpath=following-sibling::span')
                await expect(counter).toHaveCount(1)
                await expect(caption).toHaveCount(1)

                expect((await readRect(header)).height).toBe(SUB_BAR_HEIGHT_PX)
                expect(await readTextLineCount(counter)).toBe(SINGLE_LINE)
                expect(await readTextLineCount(caption)).toBe(SINGLE_LINE)
            })

            test(`${target.path} ${target.title} 의 이전/다음 버튼이 이미지와 이미지가 놓이는 영역을 가리지 않는다`, async ({ page }) => {
                await gotoStable(page, target.path)
                const { overlay } = await openModalTarget(page, target)
                const previousButton = overlay.getByRole('button', { name: LIGHTBOX_PREVIOUS_BUTTON_NAME, exact: true })
                const nextButton = overlay.getByRole('button', { name: LIGHTBOX_NEXT_BUTTON_NAME, exact: true })
                const image = overlay.locator(SLOT.MEDIA_IMAGE)
                await expect(previousButton).toHaveCount(1)
                await expect(nextButton).toHaveCount(1)
                await expect(image).toHaveCount(1)

                const previousRect = await readRect(previousButton)
                const nextRect = await readRect(nextButton)
                const imageRect = await readRect(image)
                const imageAreaRect = await previousButton.locator('xpath=..').evaluate((stage) => {
                    const rect = stage.getBoundingClientRect()
                    const style = getComputedStyle(stage)

                    return {
                        left: rect.left + Number.parseFloat(style.borderLeftWidth) + Number.parseFloat(style.paddingLeft),
                        right: rect.right - Number.parseFloat(style.borderRightWidth) - Number.parseFloat(style.paddingRight),
                    }
                })

                expect(imageRect.width).toBeGreaterThan(0)
                expect(imageAreaRect.left - previousRect.right).toBe(LIGHTBOX_NAVIGATION_GAP_PX)
                expect(nextRect.left - imageAreaRect.right).toBe(LIGHTBOX_NAVIGATION_GAP_PX)
                expect(imageRect.left).toBeGreaterThanOrEqual(imageAreaRect.left)
                expect(imageRect.right).toBeLessThanOrEqual(imageAreaRect.right)
            })
        }
    })
}

for (const viewport of MODAL_TARGET.MOBILE_SIDEBAR_SHEET.viewports) {
    test.describe(`모바일 Sidebar Sheet 헤더 ${viewport.id}`, () => {
        applyViewport(viewport)

        test(`${MODAL_TARGET.MOBILE_SIDEBAR_SHEET.path} 헤더 하단선이 ThemeBar 하단선과 이어지고 닫기 셀이 바 높이를 채워 오른쪽 끝에 붙는다`, async ({
            page,
        }) => {
            await gotoStable(page, MODAL_TARGET.MOBILE_SIDEBAR_SHEET.path)
            const { overlay } = await openModalTarget(page, MODAL_TARGET.MOBILE_SIDEBAR_SHEET)
            const header = overlay.locator(SLOT.SHEET_HEADER)
            const closeCell = header.getByRole('button', { name: MODAL_CLOSE_BUTTON_NAME, exact: true })
            await expect(header).toHaveCount(1)
            await expect(closeCell).toHaveCount(1)

            const overlayRect = await readRect(overlay)
            const headerRect = await readRect(header)
            const closeCellRect = await readRect(closeCell)
            const themeBarRect = await readRect(page.locator(SLOT.THEME_BAR))

            expect(headerRect.height).toBe(SUB_BAR_HEIGHT_PX)
            expect(headerRect.bottom).toBe(themeBarRect.bottom)
            expect(closeCellRect.top).toBe(headerRect.top)
            expect(closeCellRect.height).toBe(SUB_BAR_HEIGHT_PX - HAIRLINE_WIDTH_PX)
            expect(closeCellRect.height).toBeGreaterThanOrEqual(CONTROL_HEIGHT_BAR_PX)
            expect(closeCellRect.width).toBe(BAR_ICON_CELL_WIDTH_PX)
            expect(closeCellRect.right).toBe(overlayRect.right - MODAL_TARGET.MOBILE_SIDEBAR_SHEET.borderWidths.right)
            expect(await readTextLineCount(header.getByRole('heading'))).toBe(SINGLE_LINE)
        })
    })
}

for (const viewport of FOOTER_BREAKPOINT_VIEWPORTS) {
    test.describe(`모달 푸터 방향 전환 경계 ${viewport.id}`, () => {
        applyViewport(viewport)

        for (const target of FOOTER_BREAKPOINT_TARGETS) {
            defineFooterTest(target, viewport.width)
        }
    })
}
