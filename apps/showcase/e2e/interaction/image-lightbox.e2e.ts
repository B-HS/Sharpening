import { expect, test, type Locator, type Page } from '@playwright/test'
import { ROUTE_PATH, VIEWPORTS } from '../support/constants'
import { readRect } from '../support/geometry'
import { LIGHTBOX_NEXT_BUTTON_NAME, LIGHTBOX_PREVIOUS_BUTTON_NAME } from '../support/modal-targets'
import { gotoStable, waitForLayoutFrames } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const GALLERY_BUTTON_NAME = '아키텍처 갤러리'
const FIRST_IMAGE_COUNTER = '1 / 2'
const SECOND_IMAGE_COUNTER = '2 / 2'
const TOP_EDGE_OFFSET_PX = 2
const PRESS_FEEDBACK_MAX_SHIFT_PX = 1
const CENTER_PRECISION_DIGITS = 1

const openLightbox = async (page: Page) => {
    await gotoStable(page, ROUTE_PATH.TECH_BLOG)
    await page.getByRole('button', { name: GALLERY_BUTTON_NAME }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByText(FIRST_IMAGE_COUNTER, { exact: true })).toBeVisible()
    await dialog.evaluate(async (element) => {
        await Promise.all(element.getAnimations().map((animation) => animation.finished))
    })

    return {
        dialog,
        previousButton: dialog.getByRole('button', { name: LIGHTBOX_PREVIOUS_BUTTON_NAME }),
        nextButton: dialog.getByRole('button', { name: LIGHTBOX_NEXT_BUTTON_NAME }),
    }
}

const expectCounter = (dialog: Locator, counter: string) => expect(dialog.getByText(counter, { exact: true })).toBeVisible()

test.describe('ImageLightbox 이전/다음 버튼', () => {
    for (const viewport of VIEWPORTS) {
        test.describe(viewport.id, () => {
            applyViewport(viewport)

            test('버튼 정중앙과 위쪽 가장자리를 클릭해도 이미지가 넘어간다', async ({ page }) => {
                const { dialog, previousButton, nextButton } = await openLightbox(page)
                const topEdgePosition = { x: (await readRect(nextButton)).width / 2, y: TOP_EDGE_OFFSET_PX }

                await nextButton.click()
                await expectCounter(dialog, SECOND_IMAGE_COUNTER)
                await previousButton.click()
                await expectCounter(dialog, FIRST_IMAGE_COUNTER)

                await nextButton.click({ position: topEdgePosition })
                await expectCounter(dialog, SECOND_IMAGE_COUNTER)
                await previousButton.click({ position: topEdgePosition })
                await expectCounter(dialog, FIRST_IMAGE_COUNTER)
            })

            test('누르고 있는 동안에도 버튼이 세로 중앙에서 벗어나지 않는다', async ({ page }) => {
                const { dialog, previousButton, nextButton } = await openLightbox(page)

                for (const button of [nextButton, previousButton]) {
                    const restRect = await readRect(button)
                    const center = { x: restRect.left + restRect.width / 2, y: restRect.top + restRect.height / 2 }
                    const stageRect = await readRect(button.locator('xpath=..'))
                    expect(center.y).toBeCloseTo(stageRect.top + stageRect.height / 2, CENTER_PRECISION_DIGITS)

                    await page.mouse.move(center.x, center.y)
                    await page.mouse.down()
                    await waitForLayoutFrames(page)
                    const pressedRect = await readRect(button)
                    await page.mouse.up()

                    expect(Math.abs(pressedRect.top - restRect.top)).toBeLessThanOrEqual(PRESS_FEEDBACK_MAX_SHIFT_PX)
                    expect(pressedRect.top).toBeLessThanOrEqual(center.y)
                    expect(pressedRect.bottom).toBeGreaterThanOrEqual(center.y)
                }

                await expectCounter(dialog, FIRST_IMAGE_COUNTER)
            })
        })
    }
})
