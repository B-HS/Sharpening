import { expect, test } from '@playwright/test'

const CONTROL_HEIGHT = '32px'
const CONTROL_RADIUS = '2px'
const SHARP_RADIUS = '0px'
const SHARP_RADIUS_PRESET = 'sharp'
const TRANSPARENT = 'rgba(0, 0, 0, 0)'
const REACT_PROPS_KEY_PREFIX = '__reactProps$'

test.describe('패키지 방식으로 설치한 Sharpning 소비자 페이지', () => {
    test('컨트롤 크기와 반경, 토큰 색, sharp 반경 전환, 하이드레이션이 문서대로 동작한다', async ({ page }) => {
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
        await page.keyboard.press('Escape')
        await expect(dialogContent).toHaveCount(0)

        await page.evaluate((preset) => {
            document.documentElement.dataset.radius = preset
        }, SHARP_RADIUS_PRESET)
        await expect(button).toHaveCSS('border-radius', SHARP_RADIUS)
        await expect(spButton).toHaveCSS('border-radius', SHARP_RADIUS)

        expect(consoleErrors).toEqual([])
    })
})
