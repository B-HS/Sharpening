import { expect, test } from '@playwright/test'
import { E2E_BASE_URL, LEGACY_ROUTE_REDIRECTS, PERMANENT_REDIRECT_STATUS } from '../support/constants'
import { FLOATING_TARGET } from '../support/floating-targets'
import { observeRoutes } from '../support/navigation'

const OK_STATUS = 200
const SECTION_CURRENT_VALUE = 'true'

test.describe('예전 예시 경로의 영구 리다이렉트', () => {
    for (const { source, destination } of LEGACY_ROUTE_REDIRECTS) {
        test(`${source} 는 ${PERMANENT_REDIRECT_STATUS} 으로 ${destination} 를 가리키고 따라가면 그 예시가 열린다`, async ({ page }) => {
            const response = await page.request.get(source, { maxRedirects: 0 })

            expect(response.status()).toBe(PERMANENT_REDIRECT_STATUS)
            expect(response.headers().location).toBe(destination)

            observeRoutes(page)
            const navigation = await page.goto(source)
            expect(navigation?.status()).toBe(OK_STATUS)
            await expect(page).toHaveURL(`${E2E_BASE_URL}${destination}`)
            await expect(page.locator('html')).toHaveAttribute('data-hydrated', 'true')
            await expect(FLOATING_TARGET.EXAMPLES_MENU.locateTrigger(page)).toHaveAttribute('aria-current', SECTION_CURRENT_VALUE)
        })
    }
})
