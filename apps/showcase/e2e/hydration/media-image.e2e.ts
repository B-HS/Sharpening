import { expect, test } from '@playwright/test'
import { ROUTE_PATH, SLOT } from '../support/constants'
import { gotoStable } from '../support/navigation'

const VISIBLE_OPACITY = '1'
const FIRST_MEDIA_IMAGE_SOURCE_PATTERN = /data-slot="media-image"[^>]*>.*?<img[^>]*?src="([^"]+)"/s
const BROKEN_IMAGE_PATH = '/__e2e-broken-media-image.png'
const HYDRATION_SCRIPT_GLOB = '**/_next/static/**/*.js'
const NOT_FOUND_STATUS = 404
const PRE_HYDRATION_ERROR_COUNT_KEY = 'e2e-pre-hydration-image-error-count'
const FLIGHT_TEXT_ROW_TAG = 'T'
const HEX_RADIX = 16

const toFlightTextRow = (text: string) => `${FLIGHT_TEXT_ROW_TAG}${Buffer.byteLength(text, 'utf8').toString(HEX_RADIX)},${text}`

const toSourceAttribute = (source: string) => `src="${source}"`

const breakFirstMediaImageSource = (html: string) => {
    const originalSource = html.match(FIRST_MEDIA_IMAGE_SOURCE_PATTERN)?.[1]

    if (!originalSource) {
        throw new Error('서버 렌더링된 MediaImage 의 src 를 찾지 못했습니다.')
    }

    const brokenHtml = html
        .replaceAll(toFlightTextRow(originalSource), toFlightTextRow(BROKEN_IMAGE_PATH))
        .replaceAll(toSourceAttribute(originalSource), toSourceAttribute(BROKEN_IMAGE_PATH))

    return {
        html: brokenHtml,
        brokenFlightRowCount: html.split(toFlightTextRow(originalSource)).length - 1,
        brokenImageCount: html.split(toSourceAttribute(originalSource)).length - 1,
        hasOriginalSourceLeft: brokenHtml.includes(originalSource),
    }
}

test.describe('하이드레이션 이전에 로드가 끝난 MediaImage', () => {
    test(`${ROUTE_PATH.TECH_BLOG} 서버 렌더링 이미지가 스켈레톤에 머물지 않고 표시된다`, async ({ page }) => {
        await gotoStable(page, ROUTE_PATH.TECH_BLOG)

        const images = await page.locator(`${SLOT.MEDIA_IMAGE} img`).all()
        expect(images.length).toBeGreaterThan(0)

        for (const image of images) {
            await expect(image).toHaveJSProperty('complete', true)
            await expect(image).toHaveCSS('opacity', VISIBLE_OPACITY)
        }

        await expect(page.locator(`${SLOT.MEDIA_IMAGE} ${SLOT.SKELETON}`)).toHaveCount(0)
    })
})

test.describe('하이드레이션 이전에 로드가 실패한 MediaImage', () => {
    test(`${ROUTE_PATH.TECH_BLOG} 서버 렌더링 이미지가 스켈레톤에 머물지 않고 실패 표시로 바뀐다`, async ({ page }) => {
        const documentResponse = await page.request.get(ROUTE_PATH.TECH_BLOG)
        const brokenDocument = breakFirstMediaImageSource(await documentResponse.text())
        expect(brokenDocument.brokenImageCount).toBeGreaterThan(0)
        expect(brokenDocument.brokenFlightRowCount).toBeGreaterThan(0)
        expect(brokenDocument.hasOriginalSourceLeft).toBe(false)

        const brokenImageResponse = page.waitForResponse((response) => new URL(response.url()).pathname === BROKEN_IMAGE_PATH)
        await page.addInitScript((countKey) => {
            document.addEventListener(
                'error',
                (event) => {
                    if (event.target instanceof HTMLImageElement && document.documentElement.dataset.hydrated !== 'true') {
                        sessionStorage.setItem(countKey, String(Number(sessionStorage.getItem(countKey) ?? '0') + 1))
                    }
                },
                true,
            )
        }, PRE_HYDRATION_ERROR_COUNT_KEY)
        await page.route(`**${BROKEN_IMAGE_PATH}`, (route) => route.fulfill({ status: NOT_FOUND_STATUS, body: '' }))
        await page.route(HYDRATION_SCRIPT_GLOB, async (route) => {
            await brokenImageResponse
            await route.continue()
        })
        await page.route(`**${ROUTE_PATH.TECH_BLOG}`, (route) =>
            route.request().resourceType() === 'document'
                ? route.fulfill({ response: documentResponse, body: brokenDocument.html })
                : route.continue(),
        )

        await gotoStable(page, ROUTE_PATH.TECH_BLOG)

        expect(Number(await page.evaluate((countKey) => sessionStorage.getItem(countKey), PRE_HYDRATION_ERROR_COUNT_KEY))).toBe(
            brokenDocument.brokenImageCount,
        )
        await expect(page.locator(`${SLOT.MEDIA_IMAGE} ${SLOT.SKELETON}`)).toHaveCount(0)
        await expect(page.locator(`${SLOT.MEDIA_IMAGE}[role="img"]`)).toHaveCount(brokenDocument.brokenImageCount)
        await expect(page.locator(`${SLOT.MEDIA_IMAGE} img[src="${BROKEN_IMAGE_PATH}"]`)).toHaveCount(0)

        const remainingImages = await page.locator(`${SLOT.MEDIA_IMAGE} img`).all()
        expect(remainingImages.length).toBeGreaterThan(0)
        for (const image of remainingImages) {
            await expect(image).toHaveCSS('opacity', VISIBLE_OPACITY)
        }
    })
})
