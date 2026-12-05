import { expect, type Page } from '@playwright/test'
import { PRESET_STORAGE_KEY, type SharpeningPreset } from '../../src/shared/constants/preset'
import { E2E_BASE_URL } from './constants'

/**
 * Builds a Playwright storage state that seeds the showcase preset into localStorage before the first navigation,
 * so the app applies it through its own pre-paint script instead of a UI interaction.
 * @param preset - palette, theme and radius to persist under the app storage key
 */
export const createPresetStorageState = (preset: SharpeningPreset) => ({
    cookies: [],
    origins: [
        {
            origin: E2E_BASE_URL,
            localStorage: [{ name: PRESET_STORAGE_KEY, value: JSON.stringify(preset) }],
        },
    ],
})

/**
 * Asserts that the root element carries the given preset through the attributes and theme class the app owns.
 * @param page - page that already navigated to a showcase route
 * @param preset - preset expected on the html element
 */
export const expectPresetApplied = async (page: Page, preset: SharpeningPreset) => {
    const root = page.locator('html')

    await expect(root).toHaveAttribute('data-palette', preset.palette)
    await expect(root).toHaveAttribute('data-theme', preset.theme)
    await expect(root).toHaveAttribute('data-radius', preset.radius)
    await expect(root).toContainClass(preset.theme)
}
