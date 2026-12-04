import { expect, type Page } from '@playwright/test'

const HYDRATED_ATTRIBUTE = 'data-hydrated'
const HYDRATED_VALUE = 'true'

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
