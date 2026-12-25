import { expect, test, type Locator } from '@playwright/test'
import { HAIRLINE_WIDTH_PX, SLOT, VIEWPORTS } from '../support/constants'
import {
    FLOATING_COLLISION_PADDING_PX,
    FLOATING_SIDE_OFFSET_PX,
    FLOATING_TARGET,
    FLOATING_TARGETS,
    listFloatingTargets,
    openFloatingTarget,
    type FloatingTarget,
} from '../support/floating-targets'
import {
    CENTER_ALIGNMENT,
    expectFixedHeightRows,
    FLEX_DISPLAYS,
    readDocumentOverflow,
    readOverflowingDescendants,
    readRect,
    readTextLineCount,
} from '../support/geometry'
import { FLOATING_SCROLL_BUTTON_LABELS } from '../support/modal-targets'
import { gotoStable, waitForLayoutFrames } from '../support/navigation'
import {
    expectInsideViewport,
    readBorderColors,
    readBorderEdges,
    readDropShadowOwners,
    readEscapedControls,
    readSurfaceStyle,
} from '../support/overlay'
import { applyViewport } from '../support/viewport'

const SINGLE_LINE = 1
const ROW_DIRECTION = 'row'
const HOVER_TARGET_SELECTOR =
    ':is(button, a[href], [role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"], [role="option"]):not([data-disabled])'
const VISUALLY_HIDDEN_TOOLTIP_SELECTOR = '[role="tooltip"]'
const NAVIGATION_MENU_LINK_COUNT = 2
const SURFACE_CORNER_COUNT = 4
const ALL_SIDES_HAIRLINE = { top: HAIRLINE_WIDTH_PX, right: HAIRLINE_WIDTH_PX, bottom: HAIRLINE_WIDTH_PX, left: HAIRLINE_WIDTH_PX }
const TOOLTIP_TARGETS = FLOATING_TARGETS.filter((target) => target.surfaceSlot === 'tooltip-content')
const TOOLTIP_ELEMENT_CHILD_COUNT: Record<string, number> = { [FLOATING_TARGET.EDITOR_BOLD_TOOLTIP.id]: 2 }

const readTriggerAndSurfaceBorderColors = async (trigger: Locator, overlay: Locator) => ({
    trigger: await readBorderColors(trigger),
    overlay: await readBorderColors(overlay),
})

const defineRowTest = (target: FloatingTarget, rowHeightPx: number, locateRows: NonNullable<FloatingTarget['locateRows']>) => {
    test(`${target.path} ${target.title} 의 행 높이가 ${rowHeightPx}px 로 같고 아이콘과 글자가 행의 세로 중앙에 놓인다`, async ({ page }) => {
        await gotoStable(page, target.path)
        const { overlay } = await openFloatingTarget(page, target)
        await expectFixedHeightRows(overlay, locateRows(overlay), rowHeightPx)
    })
}

const defineListAlignmentTest = (target: FloatingTarget, listAlignment: NonNullable<FloatingTarget['listAlignment']>, viewportWidth: number) => {
    const widthRule = listAlignment.isTriggerWidth ? '트리거와 같은 폭으로' : '트리거보다 좁지 않게'

    test(`${target.path} ${target.title} 트리거가 행 높이를 유지하고 열린 목록이 트리거 ${listAlignment.align === 'start' ? '왼쪽' : '오른쪽'} 끝에 맞춰 뷰포트 끝 ${FLOATING_COLLISION_PADDING_PX}px 안쪽에서 ${widthRule} 펼쳐진다`, async ({
        page,
    }) => {
        await gotoStable(page, target.path)
        const { trigger, overlay } = await openFloatingTarget(page, target)
        const triggerRect = await readRect(trigger)
        const overlayRect = await readRect(overlay)
        const alignedLeft = listAlignment.align === 'start' ? triggerRect.left : triggerRect.right - overlayRect.width

        expect(triggerRect.height).toBe(listAlignment.triggerHeightPx)
        expect(overlayRect.top).toBe(Math.round(triggerRect.bottom + FLOATING_SIDE_OFFSET_PX))
        expect(overlayRect.left).toBe(
            Math.round(
                Math.min(Math.max(alignedLeft, FLOATING_COLLISION_PADDING_PX), viewportWidth - FLOATING_COLLISION_PADDING_PX - overlayRect.width),
            ),
        )

        if (listAlignment.isTriggerWidth) {
            expect(overlayRect.width).toBe(triggerRect.width)
            return
        }

        expect(overlayRect.width).toBeGreaterThanOrEqual(triggerRect.width)
    })
}

for (const viewport of VIEWPORTS) {
    test.describe(`열린 플로팅 표면 기하 ${viewport.id}`, () => {
        applyViewport(viewport)

        for (const target of listFloatingTargets(viewport)) {
            test(`${target.path} ${target.title} 는 뷰포트 좌우 끝에서 ${FLOATING_COLLISION_PADDING_PX}px 이상 떨어져 있고 내용이 표면 밖으로 나가지 않는다`, async ({
                page,
            }) => {
                await gotoStable(page, target.path)
                const { overlay } = await openFloatingTarget(page, target)

                const fit = await expectInsideViewport(overlay)
                const overlayRect = await readRect(overlay)
                expect(overlayRect.left).toBeGreaterThanOrEqual(FLOATING_COLLISION_PADDING_PX)
                expect(viewport.width - Math.round(overlayRect.right)).toBeGreaterThanOrEqual(FLOATING_COLLISION_PADDING_PX)
                expect(fit.contentOverflow).toEqual({ horizontal: 0, vertical: 0 })
                expect(await readOverflowingDescendants(overlay)).toEqual([])

                if (target.hasControls) {
                    const controls = await readEscapedControls(overlay)
                    expect(controls.controlCount).toBeGreaterThan(0)
                    expect(controls.escaped).toEqual([])
                }

                expect((await readDocumentOverflow(page)).horizontal).toBe(0)
            })

            test(`${target.path} ${target.title} 는 반경 ${target.radius}, 1px 선, 표면 한 곳의 그림자만 가진다`, async ({ page }) => {
                await gotoStable(page, target.path)
                const { overlay } = await openFloatingTarget(page, target)

                const surface = await readSurfaceStyle(overlay)
                expect(surface.radii).toEqual([target.radius, target.radius, target.radius, target.radius])
                expect(surface.borderWidths).toEqual(ALL_SIDES_HAIRLINE)

                const borderEdges = await readBorderEdges(overlay)
                expect(borderEdges.length).toBeGreaterThan(0)
                expect(borderEdges.filter((edge) => edge.width !== HAIRLINE_WIDTH_PX)).toEqual([])

                await expect
                    .poll(async () =>
                        (await readDropShadowOwners(page)).filter((owner) => !FLOATING_SCROLL_BUTTON_LABELS.includes(owner.label ?? '')),
                    )
                    .toEqual([{ slot: target.surfaceSlot, label: null }])
            })

            test(`${target.path} ${target.title} 의 트리거와 표면 항목에 호버해도 선 색이 바뀌지 않는다`, async ({ page }) => {
                await gotoStable(page, target.path)
                await target.prepare?.(page)
                const trigger = target.locateTrigger(page)
                await expect(trigger).toHaveCount(1)

                const triggerColorsAtRest = await readBorderColors(trigger)
                await trigger.hover()
                await waitForLayoutFrames(page)
                expect(await readBorderColors(trigger)).toEqual(triggerColorsAtRest)

                if (target.isOpenedByTriggerHover && target.activation !== 'hover') {
                    const hoverOpenedOverlay = target.locateOverlay(page)
                    await expect(hoverOpenedOverlay).toBeVisible()
                    await page.keyboard.press('Escape')
                    await expect(hoverOpenedOverlay).toBeHidden()
                }

                const { overlay } = await openFloatingTarget(page, target)
                const colorsAtRest = await readTriggerAndSurfaceBorderColors(trigger, overlay)
                expect(colorsAtRest.overlay.length).toBeGreaterThan(0)
                const hoverTargets = [overlay, ...(await overlay.locator(HOVER_TARGET_SELECTOR).all())]

                for (const hoverTarget of hoverTargets) {
                    await hoverTarget.hover()
                    await waitForLayoutFrames(page)
                    await expect(overlay).toBeVisible()
                    expect(await readTriggerAndSurfaceBorderColors(trigger, overlay)).toEqual(colorsAtRest)
                }
            })

            const { rowHeightPx, locateRows, listAlignment } = target

            if (rowHeightPx !== null && locateRows !== null) {
                defineRowTest(target, rowHeightPx, locateRows)
            }

            if (listAlignment !== null) {
                defineListAlignmentTest(target, listAlignment, viewport.width)
            }
        }

        for (const target of TOOLTIP_TARGETS) {
            test(`${target.path} ${target.title} 의 내용이 한 줄로 수평 중앙 정렬된다`, async ({ page }) => {
                await gotoStable(page, target.path)
                const { overlay } = await openFloatingTarget(page, target)
                const children = overlay.locator(`:scope > :not(${VISUALLY_HIDDEN_TOOLTIP_SELECTOR})`)
                await expect(children).toHaveCount(TOOLTIP_ELEMENT_CHILD_COUNT[target.id] ?? 0)

                const layout = await overlay.evaluate((element) => {
                    const style = getComputedStyle(element)
                    const rect = element.getBoundingClientRect()
                    const singleLineHeight =
                        Number.parseFloat(style.lineHeight) +
                        Number.parseFloat(style.paddingTop) +
                        Number.parseFloat(style.paddingBottom) +
                        Number.parseFloat(style.borderTopWidth) +
                        Number.parseFloat(style.borderBottomWidth)

                    return {
                        display: style.display,
                        flexDirection: style.flexDirection,
                        alignItems: style.alignItems,
                        lineHeight: style.lineHeight,
                        fontSize: style.fontSize,
                        height: rect.height,
                        singleLineHeight,
                        center: rect.top + rect.height / 2,
                    }
                })
                expect(FLEX_DISPLAYS).toContain(layout.display)
                expect(layout.flexDirection).toBe(ROW_DIRECTION)
                expect(layout.alignItems).toBe(CENTER_ALIGNMENT)
                expect(layout.lineHeight).toBe(layout.fontSize)
                expect(layout.height).toBe(layout.singleLineHeight)

                const childRects = await Promise.all((await children.all()).map((child) => readRect(child)))
                for (const [index, childRect] of childRects.entries()) {
                    expect(childRect.top + childRect.height / 2).toBe(layout.center)
                    expect(childRect.left).toBeGreaterThanOrEqual(childRects[index - 1]?.right ?? Number.NEGATIVE_INFINITY)
                }
            })
        }

        test(`${FLOATING_TARGET.GETTING_STARTED_NAVIGATION_MENU.path} ${FLOATING_TARGET.GETTING_STARTED_NAVIGATION_MENU.title} 이 보조 바 아래로 잘리거나 가려지지 않고 펼쳐지며 링크 글자가 행 왼쪽에서 시작한다`, async ({
            page,
        }) => {
            const target = FLOATING_TARGET.GETTING_STARTED_NAVIGATION_MENU
            await gotoStable(page, target.path)
            const { trigger, overlay } = await openFloatingTarget(page, target)
            const subBar = page.locator(SLOT.NAVIGATION_MENU).filter({ visible: true }).locator('xpath=..')
            const links = target.locateRows(overlay)
            await expect(subBar).toHaveCount(1)
            await expect(links).toHaveCount(NAVIGATION_MENU_LINK_COUNT)

            const triggerRect = await readRect(trigger)
            const overlayRect = await readRect(overlay)
            const subBarRect = await readRect(subBar)
            expect(overlayRect.top).toBe(triggerRect.bottom + FLOATING_SIDE_OFFSET_PX)
            expect(overlayRect.top).toBeGreaterThanOrEqual(subBarRect.bottom)
            await expectInsideViewport(overlay)

            const hitResults = await overlay.evaluate((element) => {
                const rect = element.getBoundingClientRect()
                const probePoints = [
                    { x: rect.left + 1, y: rect.top + 1 },
                    { x: rect.right - 1, y: rect.top + 1 },
                    { x: rect.left + 1, y: rect.bottom - 1 },
                    { x: rect.right - 1, y: rect.bottom - 1 },
                    ...Array.from(element.querySelectorAll('[data-slot="navigation-menu-link"]'), (link) => {
                        const linkRect = link.getBoundingClientRect()

                        return { x: linkRect.left + linkRect.width / 2, y: linkRect.top + linkRect.height / 2 }
                    }),
                ]

                return probePoints.map((point) => {
                    const hit = document.elementFromPoint(point.x, point.y)

                    return hit !== null && element.contains(hit)
                })
            })
            expect(hitResults).toHaveLength(SURFACE_CORNER_COUNT + NAVIGATION_MENU_LINK_COUNT)
            expect(hitResults.filter((isInside) => !isInside)).toEqual([])

            for (const link of await links.all()) {
                expect(await readTextLineCount(link)).toBe(SINGLE_LINE)
            }

            const textInsets = await links.evaluateAll((elements) =>
                elements.map((link) => {
                    const range = document.createRange()
                    range.selectNodeContents(link)
                    const style = getComputedStyle(link)

                    return (
                        range.getBoundingClientRect().left -
                        link.getBoundingClientRect().left -
                        Number.parseFloat(style.borderLeftWidth) -
                        Number.parseFloat(style.paddingLeft)
                    )
                }),
            )
            expect(textInsets).toEqual(Array.from({ length: NAVIGATION_MENU_LINK_COUNT }, () => 0))
        })
    })
}
