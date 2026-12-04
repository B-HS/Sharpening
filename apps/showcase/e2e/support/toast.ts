import { expect, type Page } from '@playwright/test'
import { SLOT } from './constants'

export const TOAST_STACK_GAP_PX = 14
export const TOAST_STACK_SCALE_STEP = 0.05
export const TOAST_VIEWPORT_OFFSET_PX = 24
export const TOAST_MOBILE_VIEWPORT_OFFSET_PX = 16
export const TOAST_MOBILE_MAX_WIDTH_PX = 600
export const TOAST_STACK_TRIGGER_NAMES: readonly string[] = ['메트릭 새로고침', '즉시 배포', '메트릭 새로고침']

const TOAST_ENQUEUE_STEP_MS = 16

/**
 * Clicks each trigger in order on a page whose clock is paused and advances the fake clock just enough for the toast library to
 * enqueue the toast, so every toast stays on screen until the test advances time further. Resolves once all toasts are mounted.
 * @param page - page opened with `gotoStableWithPausedClock`
 * @param triggerNames - accessible names of the buttons that raise one toast each
 */
export const raiseToasts = async (page: Page, triggerNames: readonly string[]) => {
    const toasts = page.locator(SLOT.TOAST)

    for (const [index, name] of triggerNames.entries()) {
        await page.getByRole('button', { name, exact: true }).click()
        await page.clock.runFor(TOAST_ENQUEUE_STEP_MS)
        await expect(toasts).toHaveCount(index + 1)
    }

    await expect(toasts.and(page.locator('[data-mounted="true"]'))).toHaveCount(triggerNames.length)

    return toasts
}
