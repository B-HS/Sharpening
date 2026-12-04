import { expect, type Locator, type Page } from '@playwright/test'
import { waitForLayoutFrames } from './navigation'

export const OVERLAY_CAPTURE_MARGIN_PX = 16
export const OVERLAY_OPEN_STATE = 'open'

const CONTROL_SELECTOR = 'button, a[href], input, select, textarea'
const WINDOW_SCROLL_TRACK_SELECTOR = '[data-slot="virtual-scroll"][data-mode="window"] [data-slot="virtual-scroll-track-y"]'
const SCROLL_TRACK_HIDDEN_STATE = 'false'

const OUTSIDE_CLICK_PROBE_SIZE_PX = 8
const OUTSIDE_CLICK_PROBE_Z_INDEX = 2147483647

export type OverlayActivation = 'keyboard' | 'click' | 'hover' | 'context-menu'
export type OverlayFocusTarget = 'overlay' | 'trigger' | 'unchanged'

type OpenOverlayOptions = {
    trigger: Locator
    overlay: Locator
    backdrop?: Locator
    activation?: OverlayActivation
    focusTarget?: OverlayFocusTarget
    openState?: string | RegExp | null
}

const ACTIVATE_TRIGGER: Record<OverlayActivation, (trigger: Locator) => Promise<void>> = {
    keyboard: async (trigger) => {
        await trigger.focus()
        await trigger.press('Enter')
    },
    click: (trigger) => trigger.click(),
    hover: (trigger) => trigger.hover(),
    'context-menu': (trigger) => trigger.click({ button: 'right' }),
}

/**
 * Resolves once every finite CSS animation and transition running on the given elements or their descendants has finished.
 * Endless animations such as a spinner are ignored, so the wait cannot hang on them.
 * @param locators - elements whose own and descendant animations are awaited
 */
export const waitForAnimationsFinished = async (...locators: readonly Locator[]) => {
    await Promise.all(
        locators.map((locator) =>
            locator.evaluate(async (element) => {
                await Promise.all(
                    element
                        .getAnimations({ subtree: true })
                        .filter((animation) => Number.isFinite(animation.effect?.getComputedTiming().endTime))
                        .map((animation) => animation.finished),
                )
            }),
        ),
    )
}

/**
 * Opens an overlay through its trigger and resolves once it is visible, reports the open state, has finished its enter animation
 * and focus sits where the overlay kind puts it. Keyboard activation leaves no pointer hover behind, which keeps captures deterministic.
 * @param page - page showing the trigger
 * @param options - `trigger` and `overlay` locators, optional `backdrop` whose fade is awaited too, `activation` (default `keyboard`),
 * `focusTarget` (`overlay` for modal and focus-managed surfaces, `trigger` for surfaces that leave focus on a focused trigger,
 * `unchanged` for pointer-only surfaces such as a hovered tooltip that must not move focus at all) and `openState`,
 * the expected `data-state` value (default `open`, `null` skips the attribute check for surfaces without one)
 */
export const openOverlay = async (
    page: Page,
    { trigger, overlay, backdrop, activation = 'keyboard', focusTarget = 'overlay', openState = OVERLAY_OPEN_STATE }: OpenOverlayOptions,
) => {
    const focusBeforeActivation = await page.evaluateHandle(() => document.activeElement)
    await ACTIVATE_TRIGGER[activation](trigger)
    await expect(overlay).toBeVisible()

    if (openState !== null) {
        await expect(overlay).toHaveAttribute('data-state', openState)
    }

    await waitForAnimationsFinished(overlay, ...(backdrop ? [backdrop] : []))

    if (focusTarget === 'trigger') {
        await expect(trigger).toBeFocused()
    }

    if (focusTarget === 'overlay') {
        await expect.poll(() => overlay.evaluate((element) => element.contains(document.activeElement))).toBe(true)
    }

    if (focusTarget === 'unchanged') {
        expect(await focusBeforeActivation.evaluate((element) => element === document.activeElement)).toBe(true)
    }

    await focusBeforeActivation.dispose()
    await waitForLayoutFrames(page)
}

/**
 * Presses Escape and asserts that the overlay goes away and focus lands on the given element, normally the trigger that opened it.
 * @param page - page with the open overlay
 * @param options - `overlay` expected to disappear and `focusTarget` expected to receive focus
 */
export const closeOverlayWithEscape = async (page: Page, { overlay, focusTarget }: { overlay: Locator; focusTarget: Locator }) => {
    await page.keyboard.press('Escape')
    await expect(overlay).toBeHidden()
    await expect(focusTarget).toBeFocused()
}

const OUTSIDE_PRESS_EVENT_SEQUENCE = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'] as const

const placeOutsideClickProbe = (page: Page) =>
    page.evaluate(
        ({ sizePx, zIndex }) => {
            const probe = document.createElement('div')
            probe.dataset.e2eOutsideProbe = 'true'
            probe.style.cssText = `position:fixed;left:0;bottom:0;width:${sizePx}px;height:${sizePx}px;z-index:${zIndex}`
            document.body.append(probe)
            const rect = probe.getBoundingClientRect()

            return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
        },
        { sizePx: OUTSIDE_CLICK_PROBE_SIZE_PX, zIndex: OUTSIDE_CLICK_PROBE_Z_INDEX },
    )

/**
 * Clicks a point that belongs to no page element and asserts that the overlay goes away and focus lands on the given element.
 * A fixed, non-focusable probe is placed on top of the bottom-left corner of the viewport, so the click never activates page content
 * and a non-modal surface hands focus to the document body exactly as a click on blank page space does.
 * @param page - page with the open overlay
 * @param options - `overlay` expected to disappear and `focusTarget` expected to receive focus
 */
export const closeOverlayWithOutsideClick = async (page: Page, { overlay, focusTarget }: { overlay: Locator; focusTarget: Locator }) => {
    const center = await placeOutsideClickProbe(page)

    await page.mouse.click(center.x, center.y)
    await expect(overlay).toBeHidden()
    await expect(focusTarget).toBeFocused()
}

/**
 * Presses the outside probe with dispatched pointer and mouse events while the real pointer stays where it is, then asserts that the
 * overlay goes away and focus lands on the given element. Use it for surfaces that also close when the pointer leaves them, such as a
 * hover card, so that only the outside press, not a pointer leave on the way to the probe, can close the surface.
 * @param page - page with the open overlay and the pointer still resting on its trigger
 * @param options - `overlay` expected to disappear and `focusTarget` expected to keep or receive focus
 */
export const closeOverlayWithOutsidePressInPlace = async (page: Page, { overlay, focusTarget }: { overlay: Locator; focusTarget: Locator }) => {
    const center = await placeOutsideClickProbe(page)

    await page.locator('[data-e2e-outside-probe="true"]').evaluate(
        (probe, { clientX, clientY, eventTypes }) => {
            for (const type of eventTypes) {
                const init = { bubbles: true, cancelable: true, composed: true, button: 0, clientX, clientY }
                probe.dispatchEvent(
                    type.startsWith('pointer')
                        ? new PointerEvent(type, { ...init, pointerType: 'mouse', isPrimary: true })
                        : new MouseEvent(type, init),
                )
            }
        },
        { clientX: center.x, clientY: center.y, eventTypes: OUTSIDE_PRESS_EVENT_SEQUENCE },
    )
    await expect(overlay).toBeHidden()
    await expect(focusTarget).toBeFocused()
}

/**
 * Computes the viewport clip that frames the matched elements plus a margin on every side, clamped to the layout viewport and snapped
 * outward to whole pixels. A locator matching several elements, such as a stack of toasts, frames their union.
 * @param target - element or elements to frame
 * @param marginPx - margin kept around the elements so their borders, shadows and immediate surroundings are captured
 */
export const readCaptureClip = async (target: Locator, marginPx = OVERLAY_CAPTURE_MARGIN_PX) => {
    expect(await target.count()).toBeGreaterThan(0)

    return target.evaluateAll((elements, margin) => {
        const rects = elements.map((element) => element.getBoundingClientRect())
        const left = Math.max(0, Math.floor(Math.min(...rects.map((rect) => rect.left)) - margin))
        const top = Math.max(0, Math.floor(Math.min(...rects.map((rect) => rect.top)) - margin))
        const right = Math.min(document.documentElement.clientWidth, Math.ceil(Math.max(...rects.map((rect) => rect.right)) + margin))
        const bottom = Math.min(document.documentElement.clientHeight, Math.ceil(Math.max(...rects.map((rect) => rect.bottom)) + margin))

        return { x: left, y: top, width: right - left, height: bottom - top }
    }, marginPx)
}

/**
 * Compares only the region around an element with its baseline image instead of the whole page, which keeps baselines small.
 * The window scroll indicator shows for a while after any scroll, including the one focusing a trigger causes, so the capture
 * waits until the indicator has hidden itself again.
 * @param page - page to capture
 * @param target - element that defines the captured region
 * @param snapshotPath - snapshot path segments below the screenshot root, ending with the file name
 * @param marginPx - margin kept around the element
 */
export const expectRegionScreenshot = async (page: Page, target: Locator, snapshotPath: readonly string[], marginPx = OVERLAY_CAPTURE_MARGIN_PX) => {
    await expect(page.locator(WINDOW_SCROLL_TRACK_SELECTOR)).toHaveAttribute('data-visible', SCROLL_TRACK_HIDDEN_STATE)
    const clip = await readCaptureClip(target, marginPx)
    expect(clip.width).toBeGreaterThan(0)
    expect(clip.height).toBeGreaterThan(0)

    await expect(page).toHaveScreenshot([...snapshotPath], { clip })
}

/**
 * Measures how far an element reaches outside the layout viewport on each side and how much of its own content overflows its box.
 * @param target - rendered element, typically an open overlay surface
 */
export const readViewportFit = (target: Locator) =>
    target.evaluate((element) => {
        const rect = element.getBoundingClientRect()

        return {
            width: rect.width,
            height: rect.height,
            outside: {
                top: Math.max(0, -rect.top),
                right: Math.max(0, rect.right - document.documentElement.clientWidth),
                bottom: Math.max(0, rect.bottom - document.documentElement.clientHeight),
                left: Math.max(0, -rect.left),
            },
            contentOverflow: {
                horizontal: element.scrollWidth - element.clientWidth,
                vertical: element.scrollHeight - element.clientHeight,
            },
        }
    })

/**
 * Asserts that a rendered element lies entirely inside the layout viewport with zero tolerance and returns the measurement,
 * so callers can go on to assert `contentOverflow` where the surface is not meant to scroll.
 * @param target - rendered element, typically an open overlay surface
 */
export const expectInsideViewport = async (target: Locator) => {
    const fit = await readViewportFit(target)

    expect(fit.width).toBeGreaterThan(0)
    expect(fit.height).toBeGreaterThan(0)
    expect(fit.outside).toEqual({ top: 0, right: 0, bottom: 0, left: 0 })

    return fit
}

/**
 * Lists the interactive descendants that poke out of an element's border box. Controls inside a nested scroll container are skipped,
 * because being scrolled out of view there is expected.
 * @param target - container whose controls must stay inside it, typically an open overlay surface
 */
export const readEscapedControls = (target: Locator) =>
    target.evaluate((element, controlSelector) => {
        const bounds = element.getBoundingClientRect()
        const nestedScrollers = Array.from(element.querySelectorAll('*')).filter((candidate) => {
            const style = getComputedStyle(candidate)

            return style.overflowX !== 'visible' || style.overflowY !== 'visible'
        })
        const controls = Array.from(element.querySelectorAll(controlSelector)).filter((control) => {
            const rect = control.getBoundingClientRect()

            return rect.width > 0 && rect.height > 0 && !nestedScrollers.some((scroller) => scroller !== control && scroller.contains(control))
        })

        return {
            controlCount: controls.length,
            escaped: controls.flatMap((control) => {
                const rect = control.getBoundingClientRect()
                const isInside = rect.top >= bounds.top && rect.left >= bounds.left && rect.right <= bounds.right && rect.bottom <= bounds.bottom

                return isInside ? [] : [control.getAttribute('aria-label') ?? control.textContent ?? control.tagName]
            }),
        }
    }, CONTROL_SELECTOR)

/**
 * Reads the computed corner radii, border widths and transform state of a surface.
 * @param target - rendered surface element
 */
export const readSurfaceStyle = (target: Locator) =>
    target.evaluate((element) => {
        const style = getComputedStyle(element)

        return {
            radii: [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius],
            borderWidths: {
                top: Number.parseFloat(style.borderTopWidth),
                right: Number.parseFloat(style.borderRightWidth),
                bottom: Number.parseFloat(style.borderBottomWidth),
                left: Number.parseFloat(style.borderLeftWidth),
            },
            translate: style.translate,
            transform: style.transform,
        }
    })

/**
 * Lists every non-zero border edge of an element and its descendants with the owning `data-slot`, the side and the computed width in pixels.
 * @param target - surface whose own and inner lines are inspected
 */
export const readBorderEdges = (target: Locator) =>
    target.evaluate((element) =>
        [element, ...Array.from(element.querySelectorAll('*'))].flatMap((node) => {
            const style = getComputedStyle(node)

            return [
                { side: 'top', width: Number.parseFloat(style.borderTopWidth) },
                { side: 'right', width: Number.parseFloat(style.borderRightWidth) },
                { side: 'bottom', width: Number.parseFloat(style.borderBottomWidth) },
                { side: 'left', width: Number.parseFloat(style.borderLeftWidth) },
            ]
                .filter((edge) => edge.width !== 0)
                .map((edge) => ({ slot: node.getAttribute('data-slot'), ...edge }))
        }),
    )

/**
 * Lists every element in the document that paints a drop shadow: an outer `box-shadow` layer with a non-transparent color and a non-zero
 * offset, blur or spread. Inset layers are ignored because the system uses them as 1px lines, and the all-transparent placeholder layers
 * that utility classes emit do not count.
 * @param page - page to scan
 */
export const readDropShadowOwners = (page: Page) =>
    page.evaluate(() =>
        Array.from(document.querySelectorAll('*')).flatMap((element) => {
            const boxShadow = getComputedStyle(element).boxShadow

            if (boxShadow === 'none') {
                return []
            }

            const hasDropShadow = boxShadow.split(/,(?![^(]*\))/).some((layer) => {
                if (layer.includes('inset')) {
                    return false
                }

                const firstLengthIndex = layer.search(/-?\d*\.?\d+px/)
                const color = layer.slice(0, firstLengthIndex).trim()
                const alphaMatch = color.startsWith('rgba(') ? color.match(/,\s*([\d.]+)\)$/) : color.match(/\/\s*([\d.]+)\)$/)
                const alpha = alphaMatch ? Number.parseFloat(alphaMatch[1] ?? '') : 1
                const lengths = Array.from(layer.matchAll(/(-?\d*\.?\d+)px/g), (match) => Number.parseFloat(match[1] ?? ''))

                return alpha > 0 && lengths.some((length) => length !== 0)
            })

            return hasDropShadow ? [{ slot: element.getAttribute('data-slot'), label: element.getAttribute('aria-label') }] : []
        }),
    )

/**
 * Records the layout rectangle of every element currently below `body`, keeping the element references alive in the page
 * so the same elements can be measured again later.
 * @param page - page whose layout is recorded
 */
export const recordLayout = (page: Page) =>
    page.evaluateHandle(() =>
        Array.from(document.body.querySelectorAll('*')).map((element) => {
            const rect = element.getBoundingClientRect()

            return { element, top: rect.top, left: rect.left, width: rect.width, height: rect.height }
        }),
    )

/**
 * Measures the recorded elements again and reports the ones whose rectangle changed by any amount.
 * @param record - handle returned by `recordLayout`
 */
export const readLayoutShifts = (record: Awaited<ReturnType<typeof recordLayout>>) =>
    record.evaluate((entries) => ({
        recordedCount: entries.length,
        shifted: entries.flatMap(({ element, top, left, width, height }) => {
            const rect = element.getBoundingClientRect()
            const hasMoved = rect.top !== top || rect.left !== left || rect.width !== width || rect.height !== height

            return hasMoved
                ? [
                      {
                          name: element.getAttribute('data-slot') ?? element.getAttribute('aria-label') ?? element.tagName,
                          before: { top, left, width, height },
                          after: { top: rect.top, left: rect.left, width: rect.width, height: rect.height },
                      },
                  ]
                : []
        }),
    }))

/**
 * Records the layout once it has stopped changing: two measurements one layout frame pair apart must agree, which lets scroll-driven
 * and focus-driven updates settle without a fixed wait.
 * @param page - page whose settled layout is recorded
 */
export const recordSettledLayout = async (page: Page) => {
    await expect
        .poll(async () => {
            const probe = await recordLayout(page)
            await waitForLayoutFrames(page)
            const { shifted } = await readLayoutShifts(probe)
            await probe.dispose()

            return shifted.length
        })
        .toBe(0)

    return recordLayout(page)
}

/**
 * Reads how wide a classic scrollbar is in this browser and how much of the window width the document scrollbar takes.
 * A positive `nativeScrollbarWidth` proves the browser reserves space for scrollbars, so a zero `documentGutter` is the page's doing.
 * @param page - page under test
 */
export const readScrollbarGutter = (page: Page) =>
    page.evaluate(() => {
        const probe = document.createElement('div')
        probe.style.cssText = 'position:fixed;top:0;left:0;width:100px;height:100px;overflow:scroll;visibility:hidden'
        document.body.append(probe)
        const nativeScrollbarWidth = probe.offsetWidth - probe.clientWidth
        probe.remove()

        return { nativeScrollbarWidth, documentGutter: window.innerWidth - document.documentElement.clientWidth }
    })

/**
 * Lists the color of every non-zero border edge of an element and its descendants, so a hover can be checked for changing line colors.
 * @param target - element whose own and inner lines are read
 */
export const readBorderColors = (target: Locator) =>
    target.evaluate((element) =>
        [element, ...Array.from(element.querySelectorAll('*'))].flatMap((node) => {
            const style = getComputedStyle(node)

            return [
                { side: 'top', width: style.borderTopWidth, color: style.borderTopColor },
                { side: 'right', width: style.borderRightWidth, color: style.borderRightColor },
                { side: 'bottom', width: style.borderBottomWidth, color: style.borderBottomColor },
                { side: 'left', width: style.borderLeftWidth, color: style.borderLeftColor },
            ]
                .filter((edge) => Number.parseFloat(edge.width) !== 0)
                .map((edge) => ({ slot: node.getAttribute('data-slot') ?? node.tagName, side: edge.side, color: edge.color }))
        }),
    )
