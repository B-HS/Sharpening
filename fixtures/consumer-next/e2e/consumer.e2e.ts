import { expect, test } from '@playwright/test'

const CONTROL_HEIGHT = '32px'
const CONTROL_RADIUS = '2px'
const SHARP_RADIUS = '0px'
const SHARP_RADIUS_PRESET = 'sharp'
const TRANSPARENT = 'rgba(0, 0, 0, 0)'
const REACT_PROPS_KEY_PREFIX = '__reactProps$'
const ARTICLE_HEADING_SELECTOR = 'article h2'
const TOC_ITEM_SELECTOR = '[data-bscroll-toc="true"]'
const TOC_TARGET_INDEX = 2
const ACTIVE_ARIA_CURRENT = 'location'
const PROVIDED_CLOSE_LABEL = 'Close dialog'

test.describe('패키지 방식으로 설치한 Sharpening 소비자 페이지', () => {
    test('컨트롤 크기와 반경, 토큰 색, sharp 반경 전환, 하이드레이션, LocaleProvider 문구가 문서대로 동작한다', async ({ page }) => {
        const consoleErrors: string[] = []
        page.on('console', (message) => {
            if (message.type() === 'error') {
                consoleErrors.push(message.text())
            }
        })
        page.on('pageerror', (error) => consoleErrors.push(error.message))

        await page.goto('/')
        const button = page.locator('[data-slot="button"]')
        const spButton = page.locator('.sp-btn')
        const dialogTrigger = page.locator('[data-slot="dialog-trigger"]')
        const dialogContent = page.locator('[data-slot="dialog-content"]')

        await expect(button).toHaveCSS('height', CONTROL_HEIGHT)
        await expect(button).toHaveCSS('border-radius', CONTROL_RADIUS)
        await expect(spButton).toHaveCSS('height', CONTROL_HEIGHT)
        await expect(spButton).toHaveCSS('border-radius', CONTROL_RADIUS)

        const primaryColor = await page.evaluate(() => {
            const probe = document.createElement('div')
            probe.style.backgroundColor = 'var(--sp-primary)'
            document.body.append(probe)
            const color = getComputedStyle(probe).backgroundColor
            probe.remove()

            return color
        })
        expect(primaryColor).not.toBe(TRANSPARENT)
        await expect(button).toHaveCSS('background-color', primaryColor)

        await expect
            .poll(() =>
                dialogTrigger.evaluate((element, prefix) => Object.keys(element).some((key) => key.startsWith(prefix)), REACT_PROPS_KEY_PREFIX),
            )
            .toBe(true)
        await dialogTrigger.click()
        await expect(dialogContent).toBeVisible()
        await expect(dialogContent.getByRole('button', { name: PROVIDED_CLOSE_LABEL, exact: true })).toBeVisible()
        await page.keyboard.press('Escape')
        await expect(dialogContent).toHaveCount(0)

        await page.evaluate((preset) => {
            document.documentElement.dataset.radius = preset
        }, SHARP_RADIUS_PRESET)
        await expect(button).toHaveCSS('border-radius', SHARP_RADIUS)
        await expect(spButton).toHaveCSS('border-radius', SHARP_RADIUS)

        expect(consoleErrors).toEqual([])
    })

    test('ScrollbarToc 인디케이터가 헤딩마다 그려지고 누르면 그 헤딩이 스크롤 패딩 바로 아래로 이동해 활성이 된다', async ({ page }) => {
        const consoleErrors: string[] = []
        page.on('console', (message) => {
            if (message.type() === 'error') {
                consoleErrors.push(message.text())
            }
        })
        page.on('pageerror', (error) => consoleErrors.push(error.message))

        await page.goto('/')
        const headings = page.locator(ARTICLE_HEADING_SELECTOR)
        const items = page.locator(TOC_ITEM_SELECTOR)
        const headingCount = await headings.count()
        expect(headingCount).toBeGreaterThan(TOC_TARGET_INDEX)
        await expect(items).toHaveCount(headingCount)
        expect(await items.evaluateAll((elements) => elements.map((element) => element.textContent))).toEqual(
            await headings.evaluateAll((elements) => elements.map((element) => element.textContent)),
        )

        const scrollPadding = await page.evaluate(() => Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop))
        expect(scrollPadding).toBeGreaterThan(0)
        await items.nth(TOC_TARGET_INDEX).click()

        await expect
            .poll(() => headings.nth(TOC_TARGET_INDEX).evaluate((element) => Math.floor(element.getBoundingClientRect().top)))
            .toBe(scrollPadding)
        await expect(items.nth(TOC_TARGET_INDEX)).toHaveAttribute('aria-current', ACTIVE_ARIA_CURRENT)
        expect(consoleErrors).toEqual([])
    })
})
