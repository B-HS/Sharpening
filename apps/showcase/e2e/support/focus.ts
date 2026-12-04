import { expect, type Locator, type Page } from '@playwright/test'
import { waitForLayoutFrames } from './navigation'

const FOCUS_STEP_LIMIT = 600
const FOCUS_ENTRY_STEP_LIMIT = 4
const INDICATOR_ANCESTOR_DEPTH = 3
const FOCUSABLE_SELECTOR =
    'a[href], area[href], button, input, select, textarea, summary, iframe, [tabindex], [contenteditable]:not([contenteditable="false"])'
const SEQUENTIAL_KEY = 'Tab'
const ROVING_KEY = 'ArrowDown'

type FocusKey = typeof SEQUENTIAL_KEY | typeof ROVING_KEY

const createFocusProbe = async (page: Page, scope: Locator | null) =>
    page.evaluateHandle(
        ({ focusableSelector, ancestorDepth, scopeElement }) => {
            const readAlpha = (color: string) => {
                if (color === 'transparent') {
                    return 0
                }

                const alphaMatch = color.startsWith('rgba(') ? color.match(/,\s*([\d.]+)\)$/) : color.match(/\/\s*([\d.]+)\)$/)

                return alphaMatch ? Number.parseFloat(alphaMatch[1] ?? '') : 1
            }

            const countRingLayers = (boxShadow: string) =>
                boxShadow === 'none'
                    ? 0
                    : boxShadow.split(/,(?![^(]*\))/).filter((layer) => {
                          const firstLengthIndex = layer.search(/-?\d*\.?\d+px/)
                          const color = layer.slice(0, firstLengthIndex).trim()
                          const [offsetX = 0, offsetY = 0, blur = 0, spread = 0] = Array.from(layer.matchAll(/(-?\d*\.?\d+)px/g), (match) =>
                              Number.parseFloat(match[1] ?? ''),
                          )

                          return readAlpha(color) > 0 && offsetX === 0 && offsetY === 0 && blur === 0 && spread > 0
                      }).length

            const readLineStyle = (element: Element) => {
                const style = getComputedStyle(element)
                const sides = [
                    { width: style.borderTopWidth, color: style.borderTopColor, styleName: style.borderTopStyle },
                    { width: style.borderRightWidth, color: style.borderRightColor, styleName: style.borderRightStyle },
                    { width: style.borderBottomWidth, color: style.borderBottomColor, styleName: style.borderBottomStyle },
                    { width: style.borderLeftWidth, color: style.borderLeftColor, styleName: style.borderLeftStyle },
                ].map((side) => ({
                    color: side.color,
                    isVisible: Number.parseFloat(side.width) > 0 && side.styleName !== 'none' && readAlpha(side.color) > 0,
                }))

                return {
                    sides,
                    hasOutline: style.outlineStyle !== 'none' && Number.parseFloat(style.outlineWidth) > 0 && readAlpha(style.outlineColor) > 0,
                    ringLayerCount: countRingLayers(style.boxShadow),
                    backgroundColor: style.backgroundColor,
                    opacity: style.opacity,
                }
            }

            const readChain = (element: Element) => {
                const chain = [element]

                while (chain.length <= ancestorDepth) {
                    const parent = chain[chain.length - 1]?.parentElement

                    if (!parent || parent === document.body || parent === scopeElement?.parentElement) {
                        break
                    }

                    chain.push(parent)
                }

                return chain
            }

            const describe = (element: Element) =>
                [
                    element.tagName.toLowerCase(),
                    element.getAttribute('data-slot'),
                    element.getAttribute('aria-label') ?? element.textContent?.trim().replace(/\s+/g, ' ').slice(0, 40),
                ]
                    .filter((part) => part !== null && part !== undefined && part !== '')
                    .join(' ')

            const settleTransitions = async (elements: readonly Element[]) => {
                await Promise.allSettled(
                    elements
                        .flatMap((element) => element.getAnimations())
                        .filter((animation) => Number.isFinite(animation.effect?.getComputedTiming().endTime))
                        .map((animation) => animation.finished),
                )
            }

            const records: { element: Element; focused: ReturnType<typeof readLineStyle>[] }[] = []
            const observedActives: Element[] = []

            return {
                rest: new WeakMap<Element, ReturnType<typeof readLineStyle>>(),
                records,
                observedActives,
                seen: new Set<Element>(),
                hasEntered: scopeElement === null,
                scopeElement,
                focusableSelector,
                readLineStyle,
                readChain,
                settleTransitions,
                describe,
            }
        },
        { focusableSelector: FOCUSABLE_SELECTOR, ancestorDepth: INDICATOR_ANCESTOR_DEPTH, scopeElement: scope ? await scope.elementHandle() : null },
    )

type FocusProbe = Awaited<ReturnType<typeof createFocusProbe>>

const recordRestStyles = (probe: FocusProbe) =>
    probe.evaluate(async (state) => {
        const active = document.activeElement
        const candidates = new Set(
            [...Array.from(document.querySelectorAll(state.focusableSelector)), ...state.records.map((record) => record.element)].flatMap((element) =>
                state.readChain(element),
            ),
        )

        await state.settleTransitions([...candidates])

        for (const element of candidates) {
            if (!element.contains(active)) {
                state.rest.set(element, state.readLineStyle(element))
            }
        }
    })

const captureFocusedElement = (probe: FocusProbe, shouldRecord: boolean) =>
    probe.evaluate(async (state, isRecordable) => {
        const active = document.activeElement

        if (active === null || active === document.body || active === document.documentElement) {
            return 'wrapped'
        }

        if (active === state.observedActives.at(-1)) {
            return 'stuck'
        }

        state.observedActives.push(active)

        if (state.scopeElement !== null && !state.scopeElement.contains(active)) {
            return state.hasEntered ? 'outside' : 'entering'
        }

        state.hasEntered = true

        if (state.seen.has(active)) {
            return 'repeated'
        }

        state.seen.add(active)

        if (!isRecordable || !active.matches(':focus-visible')) {
            return 'recorded'
        }

        const chain = state.readChain(active)
        await state.settleTransitions(chain)
        state.records.push({ element: active, focused: chain.map((element) => state.readLineStyle(element)) })

        return 'recorded'
    }, shouldRecord)

type FocusStepStatus = Awaited<ReturnType<typeof captureFocusedElement>>

const readFocusVerdicts = (probe: FocusProbe) =>
    probe.evaluate((state) =>
        state.records.map(({ element, focused }) => {
            const name = state.describe(element)
            const rests = state.readChain(element).map((node) => state.rest.get(node))
            const [ownFocused] = focused
            const [ownRest] = rests

            if (!ownFocused || !ownRest) {
                return { name, hasRest: false, hasFrame: false, hasOuterLine: false, lines: [], hasIndicator: false }
            }

            const lines = focused.flatMap((focusedStyle, depth) => {
                const restStyle = rests[depth]

                if (!restStyle) {
                    return []
                }

                const owner = depth === 0 ? 'self' : `ancestor-${depth}`
                const hasBorderChange = focusedStyle.sides.some((side, index) => side.isVisible && side.color !== restStyle.sides[index]?.color)
                const addedRingCount = Math.max(0, focusedStyle.ringLayerCount - restStyle.ringLayerCount)

                return [
                    ...(focusedStyle.hasOutline && !restStyle.hasOutline ? [`${owner} outline`] : []),
                    ...Array.from({ length: addedRingCount }, () => `${owner} ring`),
                    ...(hasBorderChange ? [`${owner} border`] : []),
                ]
            })
            const hasSurfaceChange = ownFocused.backgroundColor !== ownRest.backgroundColor || ownFocused.opacity !== ownRest.opacity

            return {
                name,
                hasRest: true,
                hasFrame: ownRest.sides.every((side) => side.isVisible),
                hasOuterLine: ownFocused.hasOutline || ownFocused.ringLayerCount > 0,
                lines,
                hasIndicator: lines.length > 0 || hasSurfaceChange,
            }
        }),
    )

/**
 * Walks keyboard focus through a page or an open overlay and reports, for every element that received focus, how its focus is shown.
 * Each element is compared with its own resting style, read while focus sat elsewhere, so an indicator is whatever focus adds.
 * Both readings wait until the finite transitions of the measured elements have finished, so a border color still fading in is not read
 * as its starting value. The indicators counted are an outline, a `box-shadow` ring (zero offset and blur, positive spread), a border color change on the element or on one of its
 * nearest ancestors (a `focus-within` frame), or a background or opacity change for menu rows. `Tab` is pressed until focus wraps,
 * repeats or leaves the scope. In a scope that keeps `Tab` from moving focus, such as a Radix menu or listbox, `ArrowDown` walks the rows instead.
 * @param page - page showing the route, with the overlay already open when `scope` is given
 * @param scope - open overlay surface whose elements are walked, or `null` for the whole document starting from `body`
 * @param isInitialFocusFromKeyboard - whether the element that holds focus when an overlay walk starts got it from a keyboard action and is
 * judged too; pass `false` when the overlay was opened with the pointer and focused its own container
 */
export const readFocusIndicators = async (page: Page, scope: Locator | null, isInitialFocusFromKeyboard: boolean) => {
    const probe = await createFocusProbe(page, scope)
    let key: FocusKey = SEQUENTIAL_KEY
    let status: FocusStepStatus = 'recorded'
    let stepCount = 0
    let entryStepCount = 0

    if (scope !== null) {
        await captureFocusedElement(probe, isInitialFocusFromKeyboard)
    }

    while (stepCount < FOCUS_STEP_LIMIT && entryStepCount < FOCUS_ENTRY_STEP_LIMIT) {
        await recordRestStyles(probe)
        await page.keyboard.press(key)
        await waitForLayoutFrames(page)
        status = await captureFocusedElement(probe, true)
        stepCount += 1

        if (status === 'entering') {
            entryStepCount += 1
            continue
        }

        if (status === 'stuck' && key === SEQUENTIAL_KEY && scope !== null && stepCount === 1) {
            key = ROVING_KEY
            continue
        }

        if (status !== 'recorded') {
            break
        }
    }

    expect(stepCount, '포커스 순회가 제한 안에 끝난다').toBeLessThan(FOCUS_STEP_LIMIT)
    expect(entryStepCount, '포커스가 범위 안으로 들어간다').toBeLessThan(FOCUS_ENTRY_STEP_LIMIT)
    await recordRestStyles(probe)
    await page.evaluate(() => {
        if (document.activeElement instanceof HTMLElement) {
            document.activeElement.blur()
        }
    })
    await waitForLayoutFrames(page)
    await recordRestStyles(probe)
    const verdicts = await readFocusVerdicts(probe)
    await probe.dispose()

    return { endStatus: status, verdicts }
}
