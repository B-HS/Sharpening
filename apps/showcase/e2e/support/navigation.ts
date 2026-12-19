import { expect, test, type Page } from '@playwright/test'
import { E2E_BASE_URL } from './constants'

const HYDRATED_ATTRIBUTE = 'data-hydrated'
const HYDRATED_VALUE = 'true'
const ROUTE_ANNOTATION_TYPE = 'route'
const SHOWCASE_ORIGIN = new URL(E2E_BASE_URL).origin
const routeObservedPages = new WeakSet<Page>()

/**
 * Records every showcase path the page's main frame reaches, client-side navigations included, as `route` annotations of the running
 * test. `scripts/build-e2e-route-map.ts` reads them to map each test to the routes it depends on.
 * @param page - page whose main-frame navigations are recorded
 */
export const observeRoutes = (page: Page) => {
    if (routeObservedPages.has(page)) {
        return
    }
    routeObservedPages.add(page)
    const { annotations } = test.info()

    page.on('framenavigated', (frame) => {
        if (frame !== page.mainFrame()) {
            return
        }
        const { origin, pathname } = new URL(frame.url())
        const isRecorded = annotations.some((annotation) => annotation.type === ROUTE_ANNOTATION_TYPE && annotation.description === pathname)
        if (origin !== SHOWCASE_ORIGIN || isRecorded) {
            return
        }
        annotations.push({ type: ROUTE_ANNOTATION_TYPE, description: pathname })
    })
}

/**
 * Resolves after two animation frames, so ResizeObserver callbacks and the requestAnimationFrame work they schedule have run.
 * @param page - page whose follow-up layout frames are awaited
 */
export const waitForLayoutFrames = (page: Page) =>
    page.evaluate(
        () =>
            new Promise<void>((resolve) => {
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => resolve())
                })
            }),
    )

/**
 * Navigates to a showcase route and resolves with the document response once hydration, font loading and the follow-up layout frames
 * have settled.
 * @param page - page bound to the showcase base URL
 * @param path - route path relative to the base URL
 */
export const gotoStable = async (page: Page, path: string) => {
    observeRoutes(page)
    const response = await page.goto(path)
    await expect(page.locator('html')).toHaveAttribute(HYDRATED_ATTRIBUTE, HYDRATED_VALUE)
    await page.evaluate(async () => {
        await document.fonts.ready
    })
    await waitForLayoutFrames(page)

    return response
}

const CLOCK_PAUSE_LEAD_MS = 1000

/**
 * Installs the Playwright fake clock, navigates like `gotoStable` while time still runs, then pauses the clock shortly ahead,
 * so timers such as auto-hide delays or toast lifetimes only advance through explicit `page.clock.runFor` calls.
 * Animation frames are paused too, so callers must not wait for layout frames afterwards.
 * @param page - page bound to the showcase base URL
 * @param path - route path relative to the base URL
 */
export const gotoStableWithPausedClock = async (page: Page, path: string) => {
    await page.clock.install()
    await gotoStable(page, path)
    const pageNow = await page.evaluate(() => Date.now())
    await page.clock.pauseAt(pageNow + CLOCK_PAUSE_LEAD_MS)
}
