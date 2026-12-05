import { expect, type Locator, type Page } from '@playwright/test'
import { BREAKPOINT_LG_PX, RAIL_WIDTH_PX, SLOT, TOC_RAIL_WIDTH_PX, VIEWPORTS } from './constants'
import { waitForLayoutFrames } from './navigation'
import { waitForAnimationsFinished } from './overlay'

export const SERIES_STRIP_REGION_NAME = '가로 물리 가상 스크롤 시리즈 레일'
export const SERIES_STRIP_ALWAYS_VISIBLE_SWITCH_NAME = '가로 스크롤바 상시 표시 전환'
export const SERIES_STRIP_CARD_WIDTH_PX = 256
export const SERIES_STRIP_CONTENT_WIDTH_PX = 2055

export const SIDEBAR_TOGGLE_SHORTCUT = 'Control+b'

const SIDEBAR_COLLAPSED_ATTRIBUTE = 'data-collapsed'

export const VIRTUAL_SCROLL_SLOT = {
    VIEWPORT: '[data-slot="virtual-scroll-viewport"]',
    TRACK_X: '[data-slot="virtual-scroll-track-x"]',
} as const

/**
 * Computes the width left for the /examples/tech-blog series strip after the author rail and the ScrollbarToc rail that appear from the lg breakpoint.
 * @param viewport - viewport the route is rendered in
 */
export const readSeriesStripWidth = (viewport: (typeof VIEWPORTS)[number]) =>
    viewport.width - (viewport.width >= BREAKPOINT_LG_PX ? RAIL_WIDTH_PX + TOC_RAIL_WIDTH_PX : 0)

export const SERIES_STRIP_OVERFLOW_VIEWPORTS = VIEWPORTS.filter((viewport) => readSeriesStripWidth(viewport) < SERIES_STRIP_CONTENT_WIDTH_PX)
export const SERIES_STRIP_STATIC_VIEWPORTS = VIEWPORTS.filter((viewport) => readSeriesStripWidth(viewport) >= SERIES_STRIP_CONTENT_WIDTH_PX)

/**
 * Resolves with the desktop Sidebar once it reports the given collapsed state and its width transition has finished.
 * @param page - page showing a route with the desktop Sidebar
 * @param isCollapsed - collapsed state the Sidebar is expected to reach
 */
export const waitForSidebarState = async (page: Page, isCollapsed: boolean) => {
    const sidebar = page.locator(SLOT.SIDEBAR)

    await expect(sidebar).toHaveAttribute(SIDEBAR_COLLAPSED_ATTRIBUTE, String(isCollapsed))
    await waitForAnimationsFinished(sidebar)
    await waitForLayoutFrames(page)

    return sidebar
}

/**
 * Locates the horizontal VirtualScroll viewport rendered inside the /examples/tech-blog series strip.
 * @param page - page showing the /examples/tech-blog route
 */
export const locateSeriesStripViewport = (page: Page) =>
    page.getByRole('region', { name: SERIES_STRIP_REGION_NAME }).locator(VIRTUAL_SCROLL_SLOT.VIEWPORT)

/**
 * Reads the current horizontal scroll offset and the maximum reachable offset of a scroll container.
 * @param locator - scroll container
 */
export const readHorizontalScroll = (locator: Locator) =>
    locator.evaluate((element) => ({
        scrollLeft: element.scrollLeft,
        maxScrollLeft: element.scrollWidth - element.clientWidth,
    }))

/**
 * Reads the window scroll offsets of the document.
 * @param page - page under test
 */
export const readWindowScroll = (page: Page) => page.evaluate(() => ({ scrollX: window.scrollX, scrollY: window.scrollY }))

const REACT_DEVTOOLS_HOOK_KEY = '__REACT_DEVTOOLS_GLOBAL_HOOK__'
const REACT_PERFORMED_WORK_FLAG = 1

/**
 * Installs a minimal React DevTools global hook before any page script runs. On every commit it finds the first fiber whose props
 * contain all `trackedPropKeys` and counts the commit as a render of that component when the fiber was replaced in this commit and
 * carries React's `PerformedWork` flag, the same test React DevTools uses to tell a render from a bailout. Must be called before navigation.
 * @param page - page whose React renderer should report commits
 * @param trackedPropKeys - prop names that together identify the tracked component instance
 */
export const installReactRenderCounter = (page: Page, trackedPropKeys: readonly string[]) =>
    page.addInitScript(
        ({ hookKey, propKeys, performedWorkFlag }) => {
            type FiberNode = { child: FiberNode | null; sibling: FiberNode | null; memoizedProps: unknown; flags: number }

            const isTrackedProps = (props: unknown) => typeof props === 'object' && props !== null && propKeys.every((key) => key in props)
            const findTrackedFiber = (fiber: FiberNode | null): FiberNode | null => {
                if (!fiber) {
                    return null
                }

                if (isTrackedProps(fiber.memoizedProps)) {
                    return fiber
                }

                return findTrackedFiber(fiber.child) ?? findTrackedFiber(fiber.sibling)
            }
            const trackedState: { lastFiber: FiberNode | null } = { lastFiber: null }
            const hook = {
                isDisabled: false,
                supportsFiber: true,
                renderers: new Map(),
                injectedRendererCount: 0,
                commitCount: 0,
                trackedRenderCount: 0,
                inject: () => {
                    hook.injectedRendererCount += 1

                    return hook.injectedRendererCount
                },
                onCommitFiberRoot: (_rendererId: number, root: { current: FiberNode }) => {
                    const trackedFiber = findTrackedFiber(root.current)
                    hook.commitCount += 1

                    if (trackedFiber && trackedFiber !== trackedState.lastFiber && (trackedFiber.flags & performedWorkFlag) !== 0) {
                        hook.trackedRenderCount += 1
                    }

                    trackedState.lastFiber = trackedFiber
                },
                onCommitFiberUnmount: () => undefined,
                onPostCommitFiberRoot: () => undefined,
                checkDCE: () => undefined,
            }

            Object.defineProperty(window, hookKey, { value: hook, configurable: true })
        },
        { hookKey: REACT_DEVTOOLS_HOOK_KEY, propKeys: trackedPropKeys, performedWorkFlag: REACT_PERFORMED_WORK_FLAG },
    )

/**
 * Reads the counters kept by the hook that `installReactRenderCounter` installed.
 * @param page - page prepared with `installReactRenderCounter`
 */
export const readReactRenderStats = (page: Page) =>
    page.evaluate((hookKey) => {
        const hook: unknown = Reflect.get(window, hookKey)

        if (
            typeof hook !== 'object' ||
            hook === null ||
            !('commitCount' in hook) ||
            typeof hook.commitCount !== 'number' ||
            !('trackedRenderCount' in hook) ||
            typeof hook.trackedRenderCount !== 'number' ||
            !('injectedRendererCount' in hook) ||
            typeof hook.injectedRendererCount !== 'number'
        ) {
            throw new Error('React 렌더 카운터 훅이 설치되지 않았습니다')
        }

        return { commitCount: hook.commitCount, trackedRenderCount: hook.trackedRenderCount, injectedRendererCount: hook.injectedRendererCount }
    }, REACT_DEVTOOLS_HOOK_KEY)
