import { expect, test, type Page, type Route } from '@playwright/test'
import { ROUTE_PATH, SLOT, SUB_BAR_HEIGHT_PX, VIEWPORT } from '../support/constants'
import { readOverflowingDescendants, readRect } from '../support/geometry'
import { LIGHTBOX_NEXT_BUTTON_NAME, LIGHTBOX_PREVIOUS_BUTTON_NAME, MODAL_TARGET } from '../support/modal-targets'
import { gotoStable } from '../support/navigation'
import { closeOverlayWithEscape, openOverlay } from '../support/overlay'
import { applyViewport } from '../support/viewport'

const FIRST_IMAGE_ALT = '직교 1px 헤어라인 격자 다이어그램'
const SECOND_IMAGE_ALT = '2D 가상 스크롤 물리 다이어그램'
const FALLBACK_MESSAGE = '이미지를 불러올 수 없습니다'
const LOADING_NAME = '이미지 불러오는 중'
const CLOSE_BUTTON_NAME = '라이트박스 닫기'
const FIRST_IMAGE_ID = 'img-grid'
const FIRST_IMAGE_PATTERN = /\{\\"id\\":\\"img-grid\\",\\"url\\":\\"([^"\\]+)\\",/g
const BROKEN_IMAGE_PATH = '/__e2e-broken-lightbox-image.png'
const NOT_FOUND_STATUS = 404
const SPINNER_CELL_WIDTH_PX = SUB_BAR_HEIGHT_PX

const toFlightObjectStart = (fields: Record<string, string>) =>
    `{${Object.entries(fields)
        .map(([name, value]) => `\\"${name}\\":\\"${value}\\",`)
        .join('')}`

const openGalleryWithFirstImage = async (page: Page, createFields: (originalUrl: string) => Record<string, string>) => {
    const documentResponse = await page.request.get(ROUTE_PATH.TECH_BLOG)
    const html = await documentResponse.text()
    expect(html.match(FIRST_IMAGE_PATTERN)).toHaveLength(1)

    const body = html.replace(FIRST_IMAGE_PATTERN, (_, originalUrl: string) =>
        toFlightObjectStart({ id: FIRST_IMAGE_ID, ...createFields(originalUrl) }),
    )
    await page.route(`**${ROUTE_PATH.TECH_BLOG}`, (route) =>
        route.request().resourceType() === 'document' ? route.fulfill({ response: documentResponse, body }) : route.continue(),
    )
    await gotoStable(page, ROUTE_PATH.TECH_BLOG)

    const trigger = MODAL_TARGET.GALLERY_LIGHTBOX.locateTrigger(page)
    const dialog = MODAL_TARGET.GALLERY_LIGHTBOX.locateOverlay(page)
    await openOverlay(page, { trigger, overlay: dialog })

    return {
        trigger,
        dialog,
        media: dialog.locator(SLOT.MEDIA_IMAGE),
        spinner: dialog.getByRole('status', { name: LOADING_NAME, exact: true }),
        nextButton: dialog.getByRole('button', { name: LIGHTBOX_NEXT_BUTTON_NAME, exact: true }),
        previousButton: dialog.getByRole('button', { name: LIGHTBOX_PREVIOUS_BUTTON_NAME, exact: true }),
    }
}

for (const viewport of [VIEWPORT.MOBILE, VIEWPORT.DESKTOP]) {
    test.describe(`ImageLightbox 이미지 상태 ${viewport.id}`, () => {
        applyViewport(viewport)

        test('주소를 받지 못한 이미지는 alt 대신 실패 문구를 보이고 다른 이미지로 넘어갔다 올 수 있다', async ({ page }) => {
            const { trigger, dialog, media, spinner, nextButton, previousButton } = await openGalleryWithFirstImage(page, () => ({
                url: '',
                status: 'error',
            }))
            const failure = dialog.getByRole('img', { name: `${FIRST_IMAGE_ALT}, ${FALLBACK_MESSAGE}`, exact: true })

            await expect(failure).toBeVisible()
            await expect(media).toHaveText(FALLBACK_MESSAGE)
            await expect(media.locator('img')).toHaveCount(0)
            await expect(dialog.locator(SLOT.SKELETON)).toHaveCount(0)
            await expect(spinner).toHaveCount(0)
            expect(await readOverflowingDescendants(dialog)).toEqual([])

            await nextButton.click()
            await expect(dialog.getByRole('img', { name: SECOND_IMAGE_ALT, exact: true })).toBeVisible()
            await expect(failure).toHaveCount(0)
            await previousButton.click()
            await expect(failure).toBeVisible()

            await closeOverlayWithEscape(page, { overlay: dialog, focusTarget: trigger })
        })

        test('주소를 받는 중인 이미지는 닫기 버튼 옆 칸에 Spinner 를, 그림 자리에 Skeleton 을 보인다', async ({ page }) => {
            const { dialog, media, spinner, nextButton } = await openGalleryWithFirstImage(page, () => ({ url: '', status: 'loading' }))

            await expect(spinner).toBeVisible()
            await expect(media.locator(SLOT.SKELETON)).toBeVisible()
            await expect(media.locator('img')).toHaveCount(0)
            expect(await readOverflowingDescendants(dialog)).toEqual([])

            const cellRect = await readRect(spinner.locator('xpath=..'))
            const closeRect = await readRect(dialog.getByRole('button', { name: CLOSE_BUTTON_NAME, exact: true }))
            expect(cellRect.width).toBe(SPINNER_CELL_WIDTH_PX)
            expect(cellRect.right).toBe(closeRect.left)

            await nextButton.click()
            await expect(dialog.getByRole('img', { name: SECOND_IMAGE_ALT, exact: true })).toBeVisible()
            await expect(spinner).toHaveCount(0)
        })
    })
}

test.describe(`ImageLightbox 원본 내려받기 실패 ${VIEWPORT.DESKTOP.id}`, () => {
    applyViewport(VIEWPORT.DESKTOP)

    test('작은 그림을 보이다가 원본을 내려받지 못하면 실패 상자로 바꾸고 이유를 알린다', async ({ page }) => {
        const heldRoutes: Route[] = []
        await page.route(`**${BROKEN_IMAGE_PATH}`, (route) => {
            heldRoutes.push(route)
        })
        const { dialog, media, spinner } = await openGalleryWithFirstImage(page, (originalUrl) => ({
            url: BROKEN_IMAGE_PATH,
            previewUrl: originalUrl,
        }))

        await expect(dialog.getByRole('img', { name: FIRST_IMAGE_ALT, exact: true })).toBeVisible()
        await expect(spinner).toBeVisible()
        await expect.poll(() => heldRoutes.length).toBeGreaterThan(0)

        await Promise.all(heldRoutes.map((route) => route.fulfill({ status: NOT_FOUND_STATUS, body: '' })))
        await expect(spinner).toHaveCount(0)
        await expect(media).toHaveAttribute('role', 'img')
        await expect(media).toHaveAccessibleName(`${FIRST_IMAGE_ALT}, ${FALLBACK_MESSAGE}`)
        await expect(media).toHaveText(FALLBACK_MESSAGE)
        await expect(media.locator('img')).toHaveCount(0)
        await expect(dialog.getByRole('status')).toHaveText(`${FIRST_IMAGE_ALT}, ${FALLBACK_MESSAGE}`)
    })
})
