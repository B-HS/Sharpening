import { expect, test, type Locator } from '@playwright/test'
import { HAIRLINE_WIDTH_PX, ROUTE_PATH, SLOT, VIEWPORTS } from '../support/constants'
import { CONTROL_RADIUS } from '../support/floating-targets'
import { readRect } from '../support/geometry'
import { FLOATING_SCROLL_BUTTON_LABELS } from '../support/modal-targets'
import { gotoStableWithPausedClock } from '../support/navigation'
import { expectInsideViewport, readDropShadowOwners, readSurfaceStyle } from '../support/overlay'
import {
    raiseToasts,
    TOAST_MOBILE_MAX_WIDTH_PX,
    TOAST_MOBILE_VIEWPORT_OFFSET_PX,
    TOAST_STACK_GAP_PX,
    TOAST_STACK_SCALE_STEP,
    TOAST_STACK_TRIGGER_NAMES,
    TOAST_VIEWPORT_OFFSET_PX,
} from '../support/toast'
import { applyViewport } from '../support/viewport'

const TOAST_DESKTOP_WIDTH_PX = 320
const TOAST_SEMANTIC_BAR_WIDTH_PX = 4
const TOAST_BORDER_WIDTHS = { top: HAIRLINE_WIDTH_PX, right: HAIRLINE_WIDTH_PX, bottom: HAIRLINE_WIDTH_PX, left: TOAST_SEMANTIC_BAR_WIDTH_PX }
const ROW_DIRECTION = 'row'
const CENTER_ALIGNMENT = 'center'
const VISIBLE_OPACITY = '1'
const HIDDEN_OPACITY = '0'
const INTERACTIVE_POINTER_EVENTS = 'auto'
const HIDDEN_POINTER_EVENTS = 'none'
const SINGLE_TOAST_TRIGGER_NAMES = [TOAST_STACK_TRIGGER_NAMES[0] ?? '']
const UNTRANSFORMED_MATRIX = 'matrix(1, 0, 0, 1, 0, 0)'
const EXPANDED_TOAST_SELECTOR = '[data-expanded="true"]'

const readToastStack = (toasts: Locator) =>
    toasts.evaluateAll((elements) =>
        elements.map((toast) => {
            const rect = toast.getBoundingClientRect()
            const style = getComputedStyle(toast)

            return {
                isFront: toast.getAttribute('data-front') === 'true',
                isExpanded: toast.getAttribute('data-expanded') === 'true',
                zIndex: Number(style.zIndex),
                transform: style.transform,
                top: rect.top,
                bottom: rect.bottom,
                layoutHeight: toast instanceof HTMLElement ? toast.offsetHeight : 0,
                childOpacities: Array.from(toast.children, (child) => getComputedStyle(child).opacity),
                childPointerEvents: Array.from(toast.children, (child) => getComputedStyle(child).pointerEvents),
            }
        }),
    )

const readStackMatrix = (index: number) => {
    const scale = 1 - TOAST_STACK_SCALE_STEP * index

    return `matrix(${scale}, 0, 0, ${scale}, 0, ${-TOAST_STACK_GAP_PX * index})`
}

for (const viewport of VIEWPORTS) {
    test.describe(`토스트 배치와 쌓임 ${viewport.id}`, () => {
        applyViewport(viewport)

        const isMobileLayout = viewport.width <= TOAST_MOBILE_MAX_WIDTH_PX
        const viewportOffsetPx = isMobileLayout ? TOAST_MOBILE_VIEWPORT_OFFSET_PX : TOAST_VIEWPORT_OFFSET_PX

        test(`${ROUTE_PATH.PAAS_CONSOLE} 토스트는 오른쪽 아래 여백 ${viewportOffsetPx}px 에 놓이고 아이콘과 본문이 수평 중앙 정렬된다`, async ({
            page,
        }) => {
            await gotoStableWithPausedClock(page, ROUTE_PATH.PAAS_CONSOLE)
            const toasts = await raiseToasts(page, SINGLE_TOAST_TRIGGER_NAMES)
            const toast = toasts.first()
            const icon = toast.locator(SLOT.TOAST_ICON)
            const content = toast.locator(SLOT.TOAST_CONTENT)
            const closeButton = toast.locator(SLOT.TOAST_CLOSE_BUTTON)
            await expect(icon).toHaveCount(1)
            await expect(content).toHaveCount(1)
            await expect(closeButton).toHaveCount(1)

            await expectInsideViewport(toast)
            const toastRect = await readRect(toast)
            expect(viewport.width - toastRect.right).toBe(viewportOffsetPx)
            expect(viewport.height - toastRect.bottom).toBe(viewportOffsetPx)
            expect(toastRect.width).toBe(isMobileLayout ? viewport.width - viewportOffsetPx * 2 : TOAST_DESKTOP_WIDTH_PX)

            const surface = await readSurfaceStyle(toast)
            expect(surface.radii).toEqual([CONTROL_RADIUS, CONTROL_RADIUS, CONTROL_RADIUS, CONTROL_RADIUS])
            expect(surface.borderWidths).toEqual(TOAST_BORDER_WIDTHS)
            await expect(toast).toHaveCSS('flex-direction', ROW_DIRECTION)
            await expect(toast).toHaveCSS('align-items', CENTER_ALIGNMENT)
            expect((await readDropShadowOwners(page)).filter((owner) => !FLOATING_SCROLL_BUTTON_LABELS.includes(owner.label ?? ''))).toEqual([])

            const toastCenter = toastRect.top + toastRect.height / 2
            const iconRect = await readRect(icon)
            const contentRect = await readRect(content)
            const closeRect = await readRect(closeButton)
            expect(iconRect.top + iconRect.height / 2).toBe(toastCenter)
            expect(contentRect.top + contentRect.height / 2).toBe(toastCenter)
            expect(closeRect.top + closeRect.height / 2).toBe(toastCenter)
            expect(iconRect.right).toBeLessThanOrEqual(contentRect.left)
            expect(contentRect.right).toBeLessThanOrEqual(closeRect.left)
        })

        test(`${ROUTE_PATH.PAAS_CONSOLE} 접힌 토스트 더미는 최신 토스트만 내용을 보이고 이전 토스트는 ${TOAST_STACK_GAP_PX}px 씩 위로 줄어든 테두리만 드러낸다`, async ({
            page,
        }) => {
            await gotoStableWithPausedClock(page, ROUTE_PATH.PAAS_CONSOLE)
            const toasts = await raiseToasts(page, TOAST_STACK_TRIGGER_NAMES)
            const stack = await readToastStack(toasts)
            expect(stack).toHaveLength(TOAST_STACK_TRIGGER_NAMES.length)

            const frontHeight = stack[0]?.layoutHeight
            for (const [index, toast] of stack.entries()) {
                const isFront = index === 0

                expect(toast.isFront).toBe(isFront)
                expect(toast.isExpanded).toBe(false)
                expect(toast.zIndex).toBe(stack.length - index)
                expect(toast.transform).toBe(isFront ? UNTRANSFORMED_MATRIX : readStackMatrix(index))
                expect(toast.layoutHeight).toBe(frontHeight)
                expect(toast.childOpacities.length).toBeGreaterThan(0)
                expect(toast.childOpacities.filter((opacity) => opacity !== (isFront ? VISIBLE_OPACITY : HIDDEN_OPACITY))).toEqual([])
                expect(toast.childPointerEvents).toHaveLength(toast.childOpacities.length)
                expect(toast.childPointerEvents.filter((value) => value !== (isFront ? INTERACTIVE_POINTER_EVENTS : HIDDEN_POINTER_EVENTS))).toEqual(
                    [],
                )
            }

            for (const toast of await toasts.all()) {
                await expectInsideViewport(toast)
            }
        })

        test(`${ROUTE_PATH.PAAS_CONSOLE} 토스트 더미에 호버하면 겹치지 않고 ${TOAST_STACK_GAP_PX}px 간격으로 펼쳐진다`, async ({ page }) => {
            await gotoStableWithPausedClock(page, ROUTE_PATH.PAAS_CONSOLE)
            const toasts = await raiseToasts(page, TOAST_STACK_TRIGGER_NAMES)

            await toasts.first().hover()
            await expect(toasts.and(page.locator(EXPANDED_TOAST_SELECTOR))).toHaveCount(TOAST_STACK_TRIGGER_NAMES.length)
            const stack = await readToastStack(toasts)
            expect(stack).toHaveLength(TOAST_STACK_TRIGGER_NAMES.length)

            for (const [index, toast] of stack.entries()) {
                expect(toast.childOpacities.filter((opacity) => opacity !== VISIBLE_OPACITY)).toEqual([])
                expect(toast.childPointerEvents.filter((value) => value !== INTERACTIVE_POINTER_EVENTS)).toEqual([])
                const newer = stack[index - 1]

                if (newer !== undefined) {
                    expect(newer.top - toast.bottom).toBe(TOAST_STACK_GAP_PX)
                }
            }

            for (const toast of await toasts.all()) {
                await expectInsideViewport(toast)
            }
        })
    })
}
