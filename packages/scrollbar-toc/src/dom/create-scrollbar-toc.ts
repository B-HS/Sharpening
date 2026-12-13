import { resolveActiveHeading, pinNavigationTarget, type PinnedHeading } from '../core/active-heading'
import type { HeadingLevel } from '../core/heading-levels'
import { resolveMaxScrollY, resolveScrollTarget } from '../core/scroll-target'
import { layoutTrack } from '../core/track-layout'
import { collectHeadings, readDocumentTop, readLayoutTop } from './headings'
import { INDICATOR_SLOT, renderItems, type TocEntry } from './render-items'

const DEFAULT_BUTTON_HEIGHT_PX = 16
const DEFAULT_INLINE_END_OFFSET_PX = 0
const DEFAULT_TRACK_INSET_PX = 8
const DEFAULT_MIN_THUMB_LENGTH_PX = 0
const ACTIVE_ATTRIBUTE = 'data-active'
const ACTIVE_ARIA_CURRENT = 'location'
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
const RIGHT_TO_LEFT = 'rtl'
const SCROLL_KEYS = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '])
const PASSIVE_LISTENER = { passive: true } as const
const CONTAINER_MUTATIONS = { childList: true, subtree: true, characterData: true } as const

/**
 * Element whose headings the indicator lists, or a resolver that finds it. A resolver is called again on every refresh, so the indicator
 * follows a container that is replaced or mounted later; it returns `null` while there is no container.
 */
export type ScrollbarTocContainer = HTMLElement | (() => HTMLElement | null)

/**
 * Options of {@link createScrollbarToc}.
 */
export type ScrollbarTocOptions = {
    /**
     * Heading levels to leave out. Excluding every level renders nothing.
     */
    exceptLevels?: readonly HeadingLevel[]
    /**
     * Distance in px left above a heading after navigation, which is also the baseline of the active heading and where the track starts below fixed chrome.
     * Defaults to the computed `scroll-padding-top` of the root element, read on every refresh.
     */
    scrollOffset?: number
    /**
     * Distance in px between the indicator items and the inline end of the viewport: the right edge, or the left edge when the root element is right-to-left.
     * Defaults to `0`.
     */
    inlineEndOffset?: number
    /**
     * Expanded label height in px. Labels keep clear of each other by this height, and the track holds as many labels as fit before
     * neighbors fold. Defaults to `16`.
     */
    buttonHeight?: number
    /**
     * Distance in px between the fixed chrome and the start of the track, and between the end of the track and the viewport bottom.
     * Set it to the margin of the scrollbar the indicator sits beside. Defaults to `8`.
     */
    trackInset?: number
    /**
     * Smallest length in px of the thumb of the scrollbar the indicator sits beside. A thumb held at this length shortens its travel,
     * and the bars follow. Defaults to `0`, a thumb that is always proportional to the viewport.
     */
    minThumbLength?: number
    /**
     * Scroll behavior of item navigation. Defaults to `'instant'` under `prefers-reduced-motion: reduce` and `'smooth'` otherwise, decided on every click.
     */
    scrollBehavior?: ScrollBehavior
}

/**
 * Handle of an indicator created by {@link createScrollbarToc}.
 */
export type ScrollbarTocController = {
    /**
     * Measures the headings again and redraws the indicator now.
     */
    refresh: () => void
    /**
     * Removes the indicator with its listeners and observers. Further calls do nothing.
     */
    destroy: () => void
}

const readRootScrollPadding = () => {
    const scrollPadding = Number.parseFloat(window.getComputedStyle(document.documentElement).scrollPaddingTop)

    return Number.isFinite(scrollPadding) ? scrollPadding : 0
}

const readMaxScrollY = () => resolveMaxScrollY(document.documentElement.scrollHeight, window.innerHeight)

/**
 * Draws a scrollbar-style table of contents for the headings inside `container`: short fixed bars at the inline end of the viewport.
 * A bar sits where the top of a scrollbar thumb rests once the window has scrolled to its heading, for a scrollbar whose track runs from
 * `scrollOffset + trackInset` to `trackInset` above the viewport bottom. Pressing a bar scrolls to its heading as measured at that moment,
 * and the bar of the heading under the scroll offset carries `data-active='true'` and `aria-current='location'`.
 * Every bar carries `--scrollbar-toc-label-offset`, the distance to move it by while it shows as an expanded label, so that labels
 * center on their bars without overlapping.
 * When the expanded labels cannot fit on the track, neighboring bars fold into one bar that stands for its first heading in document order,
 * carries `data-heading-count` with the number of folded headings and is active while any of them is.
 * The indicator follows size changes of the container, the root element and `body`, content changes of the container and window resizes,
 * redrawing once per animation frame. Pass a resolver as `container` when the container element can change while the indicator lives.
 * Call `destroy` when the indicator leaves the page. Browser only; importing the module has no side effects.
 */
export const createScrollbarToc = (container: ScrollbarTocContainer, options: ScrollbarTocOptions = {}): ScrollbarTocController => {
    let observedContainer: HTMLElement | null | undefined
    let indicatorElement: HTMLElement | null = null
    let entries: TocEntry[] = []
    let activeButton: HTMLButtonElement | null = null
    let pinned: PinnedHeading<HTMLElement> | null = null
    let scrollOffset = 0
    let refreshFrame: number | null = null
    let activeFrame: number | null = null
    let isDestroyed = false

    const readScrollTarget = (heading: HTMLElement, maxScrollY: number) =>
        resolveScrollTarget({ documentTop: readDocumentTop(heading), scrollOffset, maxScrollY })

    const syncActiveItem = () => {
        const maxScrollY = readMaxScrollY()
        const resolved = resolveActiveHeading({
            candidates: entries.map((entry) => ({ key: entry.heading.element, scrollTarget: readScrollTarget(entry.heading.element, maxScrollY) })),
            scrollY: window.scrollY,
            maxScrollY,
            pinned,
        })
        const nextActiveButton = entries.find((entry) => entry.heading.element === resolved.activeKey)?.button ?? null
        pinned = resolved.pinned

        if (nextActiveButton === activeButton) {
            return
        }

        activeButton?.removeAttribute(ACTIVE_ATTRIBUTE)
        activeButton?.removeAttribute('aria-current')
        nextActiveButton?.setAttribute(ACTIVE_ATTRIBUTE, 'true')
        nextActiveButton?.setAttribute('aria-current', ACTIVE_ARIA_CURRENT)
        activeButton = nextActiveButton
    }

    const runScheduledActiveSync = () => {
        activeFrame = null
        syncActiveItem()
    }

    const scheduleActiveSync = () => {
        if (activeFrame !== null) {
            return
        }

        activeFrame = window.requestAnimationFrame(runScheduledActiveSync)
    }

    const navigate = (heading: HTMLElement) => {
        const maxScrollY = readMaxScrollY()
        const scrollTarget = readScrollTarget(heading, maxScrollY)
        const behavior = options.scrollBehavior ?? (window.matchMedia(REDUCED_MOTION_QUERY).matches ? 'instant' : 'smooth')

        pinned = pinNavigationTarget(heading, scrollTarget, maxScrollY)
        window.scrollTo({ top: scrollTarget, behavior })
        scheduleActiveSync()
    }

    const cancelScheduledRefresh = () => {
        if (refreshFrame !== null) {
            window.cancelAnimationFrame(refreshFrame)
            refreshFrame = null
        }
    }

    const removeIndicator = () => {
        indicatorElement?.remove()
        indicatorElement = null
        entries = []
    }

    const refresh = () => {
        cancelScheduledRefresh()

        if (isDestroyed) {
            return
        }

        const focusedHeading = entries.find((entry) => entry.button === document.activeElement)?.heading.element
        const currentContainer = typeof container === 'function' ? container() : container
        removeIndicator()
        observeContainer(currentContainer)
        scrollOffset = options.scrollOffset ?? readRootScrollPadding()

        const headings = currentContainer?.isConnected ? collectHeadings(currentContainer, options.exceptLevels) : []
        const rendered = renderItems(
            layoutTrack({
                documentTops: headings.map((heading) => readLayoutTop(heading.element)),
                documentHeight: document.documentElement.scrollHeight,
                viewportHeight: window.innerHeight,
                scrollOffset,
                buttonHeight: options.buttonHeight ?? DEFAULT_BUTTON_HEIGHT_PX,
                trackInset: options.trackInset ?? DEFAULT_TRACK_INSET_PX,
                minThumbLength: options.minThumbLength ?? DEFAULT_MIN_THUMB_LENGTH_PX,
            }),
            headings,
            {
                inlineEndOffset: options.inlineEndOffset ?? DEFAULT_INLINE_END_OFFSET_PX,
                isRightToLeft: window.getComputedStyle(document.documentElement).direction === RIGHT_TO_LEFT,
                onNavigate: navigate,
            },
        )

        indicatorElement = rendered.indicatorElement
        entries = rendered.entries

        if (indicatorElement !== null) {
            document.body.append(indicatorElement)
        }

        entries.find((entry) => entry.heading.element === focusedHeading)?.button.focus({ preventScroll: true })
        syncActiveItem()
    }

    const scheduleRefresh = () => {
        if (isDestroyed) {
            return
        }

        cancelScheduledRefresh()
        refreshFrame = window.requestAnimationFrame(refresh)
    }

    const isIndicatorMutation = (record: MutationRecord) => {
        const changedNodes = [...Array.from(record.addedNodes), ...Array.from(record.removedNodes)]

        return changedNodes.length > 0 && changedNodes.every((node) => node instanceof HTMLElement && node.dataset.slot === INDICATOR_SLOT)
    }

    const handleContainerMutation = (records: readonly MutationRecord[]) => {
        if (records.every(isIndicatorMutation)) {
            return
        }

        scheduleRefresh()
    }

    const handleKeyDown = (event: KeyboardEvent) => {
        if (SCROLL_KEYS.has(event.key)) {
            pinned = null
        }
    }

    const releasePinnedHeading = () => {
        pinned = null
    }

    const resizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(scheduleRefresh)
    const mutationObserver = typeof MutationObserver === 'undefined' ? null : new MutationObserver(handleContainerMutation)

    const observeContainer = (nextContainer: HTMLElement | null) => {
        if (nextContainer === observedContainer) {
            return
        }

        observedContainer = nextContainer
        resizeObserver?.disconnect()
        mutationObserver?.disconnect()
        resizeObserver?.observe(document.documentElement)
        resizeObserver?.observe(document.body)

        if (nextContainer === null) {
            return
        }

        resizeObserver?.observe(nextContainer)
        mutationObserver?.observe(nextContainer, CONTAINER_MUTATIONS)
    }

    window.addEventListener('resize', scheduleRefresh, PASSIVE_LISTENER)
    window.addEventListener('scroll', scheduleActiveSync, PASSIVE_LISTENER)
    window.addEventListener('wheel', releasePinnedHeading, PASSIVE_LISTENER)
    window.addEventListener('touchstart', releasePinnedHeading, PASSIVE_LISTENER)
    window.addEventListener('keydown', handleKeyDown, PASSIVE_LISTENER)
    refresh()

    const destroy = () => {
        if (isDestroyed) {
            return
        }

        isDestroyed = true
        cancelScheduledRefresh()

        if (activeFrame !== null) {
            window.cancelAnimationFrame(activeFrame)
            activeFrame = null
        }

        window.removeEventListener('resize', scheduleRefresh)
        window.removeEventListener('scroll', scheduleActiveSync)
        window.removeEventListener('wheel', releasePinnedHeading)
        window.removeEventListener('touchstart', releasePinnedHeading)
        window.removeEventListener('keydown', handleKeyDown)
        resizeObserver?.disconnect()
        mutationObserver?.disconnect()
        removeIndicator()
        activeButton = null
        pinned = null
    }

    return { refresh, destroy }
}
