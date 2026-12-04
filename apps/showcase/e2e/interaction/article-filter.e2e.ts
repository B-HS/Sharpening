import { expect, test } from '@playwright/test'
import { ROUTE_PATH, VIEWPORTS } from '../support/constants'
import { gotoStable } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const ARTICLE_FILTER_SELECTOR = '[data-slot="article-filter"]'
const TAG_FILTER_NAME = '태그 필터'
const TAG_OPTION_NAME = /^#/
const SINGLE_TAG_SELECTED_TEXT = '태그 (1)'

test.describe('ArticleFilter 태그 필터 콤보박스', () => {
    for (const viewport of VIEWPORTS) {
        test.describe(viewport.id, () => {
            applyViewport(viewport)

            test('접근성 이름을 가지며 태그를 선택해 표시 문구가 바뀌어도 이름을 유지한다', async ({ page }) => {
                await gotoStable(page, ROUTE_PATH.TECH_BLOG)
                const filter = page.locator(ARTICLE_FILTER_SELECTOR)
                await expect(filter.getByRole('combobox')).toHaveCount(1)

                const tagCombobox = filter.getByRole('combobox', { name: TAG_FILTER_NAME, exact: true })
                await expect(tagCombobox).toBeVisible()
                await expect(tagCombobox).toHaveText(TAG_FILTER_NAME)
                await expect(tagCombobox).toHaveAttribute('aria-expanded', 'false')

                await tagCombobox.click()
                await expect(tagCombobox).toHaveAttribute('aria-expanded', 'true')
                await page.getByRole('dialog').getByRole('button', { name: TAG_OPTION_NAME }).first().click()

                await expect(tagCombobox).toHaveText(SINGLE_TAG_SELECTED_TEXT)
                await expect(filter.getByRole('combobox')).toHaveAccessibleName(TAG_FILTER_NAME)
            })
        })
    }
})
