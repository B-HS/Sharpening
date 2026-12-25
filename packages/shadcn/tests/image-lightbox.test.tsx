import { describe, expect, test } from 'bun:test'
import type { ImageLightboxProps, LightboxImageItem } from '../components/image-lightbox'
import { LocaleProvider } from '../lib/locale'
import { click, failImage, loadImage } from './support/dom-events'
import { ENGLISH_LABELS } from './support/english-labels'
import { mountScene } from './support/mount-scene'
import { findHangulLabels, readRenderedLabels, useDomEnvironment } from './support/rendered-labels'
import { withEnglishLabels } from './support/with-english-labels'

const ORIGINAL_URL = '/original.png'
const PREVIEW_URL = '/preview.png'
const FILE_NAME = 'receipt.png'
const LOADING_LABEL = '이미지 불러오는 중'
const FALLBACK_LABEL = '이미지를 불러올 수 없습니다'
const FAILURE_MESSAGE = '불러오지 못했습니다'
const ORIGINAL_SELECTOR = `img[src="${ORIGINAL_URL}"]`
const PREVIEW_SELECTOR = `img[src="${PREVIEW_URL}"]`
const NEXT_PREVIEW_URL = '/next-preview.png'
const LIVE_TEXT_SELECTOR = '[role="status"]:not([data-slot="spinner"])'
const NEXT_BUTTON_SELECTOR = '[aria-label="다음 이미지"]'
const PREVIOUS_BUTTON_SELECTOR = '[aria-label="이전 이미지"]'
const READY_IMAGE: LightboxImageItem = { id: 'receipt', url: ORIGINAL_URL, alt: FILE_NAME }
const PREVIEWED_IMAGE: LightboxImageItem = { ...READY_IMAGE, previewUrl: PREVIEW_URL }
const LOADING_IMAGE: LightboxImageItem = { ...READY_IMAGE, url: '', status: 'loading' }
const FAILED_IMAGE: LightboxImageItem = { ...READY_IMAGE, url: '', status: 'error' }
const MAP_IMAGE: LightboxImageItem = { id: 'map', url: '/map.png' }
const SKELETON_VIEW = { spinner: LOADING_LABEL, hasSkeleton: true, visibleImages: [], failure: null }
const PREVIEW_VIEW = { spinner: LOADING_LABEL, hasSkeleton: false, visibleImages: [{ src: PREVIEW_URL, alt: FILE_NAME }], failure: null }
const ORIGINAL_VIEW = { spinner: null, hasSkeleton: false, visibleImages: [{ src: ORIGINAL_URL, alt: FILE_NAME }], failure: null }

const createLightbox = async (images: readonly LightboxImageItem[], props: Partial<ImageLightboxProps> = {}) => {
    const { ImageLightbox } = await import('../components/image-lightbox')

    return <ImageLightbox isOpen images={images} onOpenChange={() => undefined} {...props} />
}

const readView = () => {
    const failure = document.querySelector('[data-slot="media-image"][role="img"]')

    return {
        spinner: document.querySelector('[data-slot="spinner"]')?.getAttribute('aria-label') ?? null,
        hasSkeleton: document.querySelector('[data-slot="skeleton"]') !== null,
        visibleImages: Array.from(document.querySelectorAll('img'))
            .filter((image) => !image.classList.contains('opacity-0'))
            .map((image) => ({ src: image.getAttribute('src'), alt: image.getAttribute('alt') })),
        failure: failure ? { message: failure.textContent, name: failure.getAttribute('aria-label') } : null,
    }
}

const readLiveText = () => document.querySelector(LIVE_TEXT_SELECTOR)?.textContent ?? null

const readTitle = () => document.querySelector('[data-slot="dialog-title"]')?.textContent

useDomEnvironment()

describe('ImageLightbox 불러오는 중', () => {
    test('status 와 previewUrl 이 없으면 MediaImage 만 그린다', async () => {
        const scene = await mountScene(await createLightbox([READY_IMAGE]))

        expect(document.querySelectorAll('img').length).toBe(1)
        await loadImage(ORIGINAL_SELECTOR)
        expect(readView()).toEqual(ORIGINAL_VIEW)
        expect(readLiveText()).toBeNull()
        await scene.unmount()
    })

    test('작은 그림이 없으면 주소를 받는 동안과 원본을 내려받는 동안 Skeleton 과 Spinner 를 보인다', async () => {
        const scene = await mountScene(await createLightbox([LOADING_IMAGE]))

        expect(readView()).toEqual(SKELETON_VIEW)
        expect(document.querySelectorAll('img').length).toBe(0)
        await scene.render(await createLightbox([READY_IMAGE]))
        expect(readView()).toEqual(SKELETON_VIEW)
        expect(document.querySelector(ORIGINAL_SELECTOR)?.getAttribute('alt')).toBe('')
        await loadImage(ORIGINAL_SELECTOR)
        expect(readView()).toEqual(ORIGINAL_VIEW)
        await scene.unmount()
    })

    test('status 가 있으면 url 에 주소가 있어도 원본을 요청하지 않는다', async () => {
        const scene = await mountScene(await createLightbox([{ ...READY_IMAGE, status: 'loading' }]))

        expect(document.querySelectorAll('img').length).toBe(0)
        expect(readView()).toEqual(SKELETON_VIEW)
        await scene.render(await createLightbox([{ ...READY_IMAGE, status: 'error' }]))
        expect(document.querySelectorAll('img').length).toBe(0)
        expect(readView().failure?.message).toBe(FALLBACK_LABEL)
        await scene.unmount()
    })

    test('다른 이미지를 보는 동안 주소를 받은 이미지도 원본을 내려받는 동안 Skeleton 과 Spinner 를 보인다', async () => {
        const scene = await mountScene(await createLightbox([MAP_IMAGE, LOADING_IMAGE]))

        await scene.render(await createLightbox([MAP_IMAGE, READY_IMAGE]))
        expect(readView().spinner).toBeNull()
        await click(NEXT_BUTTON_SELECTOR)
        expect(readView()).toEqual(SKELETON_VIEW)
        await scene.unmount()
    })

    test('작은 그림은 내려온 뒤에 보이고, 원본이 준비될 때까지 그대로 두었다가 바꾼다', async () => {
        const scene = await mountScene(await createLightbox([{ ...LOADING_IMAGE, previewUrl: PREVIEW_URL }]))
        const preview = document.querySelector(PREVIEW_SELECTOR)

        expect(readView()).toEqual(SKELETON_VIEW)
        await loadImage(PREVIEW_SELECTOR)
        expect(readView()).toEqual(PREVIEW_VIEW)
        await scene.render(await createLightbox([PREVIEWED_IMAGE]))
        expect(readView()).toEqual(PREVIEW_VIEW)
        expect(document.querySelector(PREVIEW_SELECTOR) === preview).toBe(true)

        const original = document.querySelector(ORIGINAL_SELECTOR)
        expect(original?.getAttribute('alt')).toBe('')
        await loadImage(ORIGINAL_SELECTOR)
        expect(readView()).toEqual(ORIGINAL_VIEW)
        expect(document.querySelector(ORIGINAL_SELECTOR) === original).toBe(true)
        await scene.unmount()
    })

    test('작은 그림이 깨지면 Skeleton 으로 바꾸고 원본을 계속 기다린다', async () => {
        const scene = await mountScene(await createLightbox([PREVIEWED_IMAGE]))

        await failImage(PREVIEW_SELECTOR)
        expect(readView()).toEqual(SKELETON_VIEW)
        expect(document.querySelector(PREVIEW_SELECTOR) === null).toBe(true)
        await loadImage(ORIGINAL_SELECTOR)
        expect(readView()).toEqual(ORIGINAL_VIEW)
        await scene.unmount()
    })

    test('한 이미지의 작은 그림이 깨져도 다음 이미지의 작은 그림은 보인다', async () => {
        const scene = await mountScene(await createLightbox([PREVIEWED_IMAGE, { ...MAP_IMAGE, previewUrl: NEXT_PREVIEW_URL }]))

        await failImage(PREVIEW_SELECTOR)
        await click(NEXT_BUTTON_SELECTOR)
        await loadImage(`img[src="${NEXT_PREVIEW_URL}"]`)
        expect(readView()).toMatchObject({ spinner: LOADING_LABEL, hasSkeleton: false, visibleImages: [{ src: NEXT_PREVIEW_URL, alt: 'map' }] })
        await scene.unmount()
    })

    test('여러 장이면 지금 보이는 이미지의 상태만 따른다', async () => {
        const scene = await mountScene(await createLightbox([PREVIEWED_IMAGE, MAP_IMAGE]))

        await loadImage(ORIGINAL_SELECTOR)
        await click(NEXT_BUTTON_SELECTOR)
        expect(readView().spinner).toBeNull()
        await click(PREVIOUS_BUTTON_SELECTOR)
        await loadImage(PREVIEW_SELECTOR)
        expect(readView()).toEqual(PREVIEW_VIEW)
        await loadImage(ORIGINAL_SELECTOR)
        expect(readView().spinner).toBeNull()
        await scene.unmount()
    })

    test('원본을 보이는 중에 initialIndex 만 바뀌어도 불러오는 중으로 되돌아가지 않는다', async () => {
        const images = [MAP_IMAGE, PREVIEWED_IMAGE]
        const scene = await mountScene(await createLightbox(images))

        await click(NEXT_BUTTON_SELECTOR)
        await loadImage(ORIGINAL_SELECTOR)
        await scene.render(await createLightbox(images, { initialIndex: 1 }))
        expect(readView()).toMatchObject({ spinner: null, visibleImages: [{ src: ORIGINAL_URL }] })
        await scene.unmount()
    })
})

describe('ImageLightbox 실패', () => {
    test('status 가 error 이면 alt 대신 이유를 보이고 이름에는 alt 를 남긴다', async () => {
        const scene = await mountScene(await createLightbox([FAILED_IMAGE]))

        expect(readView()).toEqual({
            spinner: null,
            hasSkeleton: false,
            visibleImages: [],
            failure: { message: FALLBACK_LABEL, name: `${FILE_NAME}, ${FALLBACK_LABEL}` },
        })
        await scene.unmount()
    })

    test('failureMessage 는 status 와 원본 내려받기 실패에 모두 쓴다', async () => {
        const failure = { message: FAILURE_MESSAGE, name: `${FILE_NAME}, ${FAILURE_MESSAGE}` }
        const labels = { failureMessage: FAILURE_MESSAGE }
        const scene = await mountScene(await createLightbox([READY_IMAGE], { labels }))

        await failImage(ORIGINAL_SELECTOR)
        expect(readView().failure).toEqual(failure)
        await scene.render(await createLightbox([FAILED_IMAGE], { labels }))
        expect(readView().failure).toEqual(failure)
        await scene.render(await createLightbox([PREVIEWED_IMAGE], { labels }))
        await failImage(ORIGINAL_SELECTOR)
        expect(readView()).toEqual({ spinner: null, hasSkeleton: false, visibleImages: [], failure })
        await scene.unmount()
    })

    test('failureMessage 가 없으면 status 와 previewUrl 을 쓰지 않은 이미지만 MediaImage 처럼 alt 를 보인다', async () => {
        const scene = await mountScene(await createLightbox([READY_IMAGE]))

        await failImage(ORIGINAL_SELECTOR)
        expect(readView().failure).toEqual({ message: FILE_NAME, name: FILE_NAME })
        await scene.render(await createLightbox([PREVIEWED_IMAGE]))
        await failImage(ORIGINAL_SELECTOR)
        expect(readView().failure).toEqual({ message: FALLBACK_LABEL, name: `${FILE_NAME}, ${FALLBACK_LABEL}` })
        await scene.unmount()
    })

    test('불러오는 동안 비어 있던 알림 칸에 실패하면 이름과 이유를 넣는다', async () => {
        const failedText = `${FILE_NAME}, ${FALLBACK_LABEL}`
        const scene = await mountScene(await createLightbox([LOADING_IMAGE]))
        const liveRegion = document.querySelector(LIVE_TEXT_SELECTOR)

        expect(readLiveText()).toBe('')
        await scene.render(await createLightbox([FAILED_IMAGE]))
        expect(readLiveText()).toBe(failedText)
        await scene.render(await createLightbox([PREVIEWED_IMAGE]))
        expect(readLiveText()).toBe('')
        await failImage(ORIGINAL_SELECTOR)
        expect(readLiveText()).toBe(failedText)
        expect(document.querySelector(LIVE_TEXT_SELECTOR) === liveRegion).toBe(true)
        await scene.unmount()
    })

    test('상태를 쓰지 않는 이미지를 보는 동안에도 알림 칸이 비어 있다가 실패한 이미지로 넘기면 같은 칸의 글자만 바뀐다', async () => {
        const scene = await mountScene(await createLightbox([MAP_IMAGE, FAILED_IMAGE]))
        const liveRegion = document.querySelector(LIVE_TEXT_SELECTOR)

        expect(readLiveText()).toBe('')
        await click(NEXT_BUTTON_SELECTOR)
        expect(readLiveText()).toBe(`${FILE_NAME}, ${FALLBACK_LABEL}`)
        expect(document.querySelector(LIVE_TEXT_SELECTOR) === liveRegion).toBe(true)
        await click(PREVIOUS_BUTTON_SELECTOR)
        expect(readLiveText()).toBe('')
        await scene.unmount()
    })

    test('alt 가 비어 있으면 caption 을 이름으로 써서 실패한 이미지끼리 넘겨도 알림이 바뀐다', async () => {
        const images = ['a.png', 'b.png'].map((caption): LightboxImageItem => ({ id: caption, url: '', alt: '', caption, status: 'error' }))
        const scene = await mountScene(await createLightbox(images))

        expect(readView().failure?.name).toBe(`a.png, ${FALLBACK_LABEL}`)
        expect(readLiveText()).toBe(`a.png, ${FALLBACK_LABEL}`)
        await click(NEXT_BUTTON_SELECTOR)
        expect(readView().failure?.name).toBe(`b.png, ${FALLBACK_LABEL}`)
        expect(readLiveText()).toBe(`b.png, ${FALLBACK_LABEL}`)
        await scene.unmount()
    })

    test('LocaleProvider 의 mediaImage.failureMessage 를 따르고 imageLightbox.failureMessage 가 더 강하다', async () => {
        const mediaImage = { failureMessage: 'Unavailable' }
        const image = await createLightbox([FAILED_IMAGE])
        const scene = await mountScene(<LocaleProvider labels={{ mediaImage }}>{image}</LocaleProvider>)

        expect(readView().failure?.message).toBe('Unavailable')
        await scene.render(<LocaleProvider labels={{ mediaImage, imageLightbox: { failureMessage: FAILURE_MESSAGE } }}>{image}</LocaleProvider>)
        expect(readView().failure?.message).toBe(FAILURE_MESSAGE)
        await scene.unmount()
    })

    test('실패한 뒤 같은 주소로 다시 받으면 원본을 새로 요청한다', async () => {
        const scene = await mountScene(await createLightbox([PREVIEWED_IMAGE]))

        await failImage(ORIGINAL_SELECTOR)
        await scene.render(await createLightbox([{ ...PREVIEWED_IMAGE, status: 'loading' }]))
        await scene.render(await createLightbox([PREVIEWED_IMAGE]))
        expect(readView()).toMatchObject({ spinner: LOADING_LABEL, failure: null })
        expect(document.querySelector(ORIGINAL_SELECTOR) === null).toBe(false)
        await scene.unmount()
    })
})

describe('ImageLightbox 창 이름', () => {
    test('title 의 {name} 자리에 caption, alt, id 가운데 처음으로 비어 있지 않은 값을 넣는다', async () => {
        const labels = { title: '{name} 크게 보기' }
        const scene = await mountScene(await createLightbox([{ ...READY_IMAGE, caption: '영수증' }], { labels }))

        expect(readTitle()).toBe('영수증 크게 보기')
        await scene.render(await createLightbox([{ ...READY_IMAGE, caption: '' }], { labels }))
        expect(readTitle()).toBe(`${FILE_NAME} 크게 보기`)
        await scene.render(await createLightbox([{ id: 'receipt', url: ORIGINAL_URL, alt: '' }], { labels }))
        expect(readTitle()).toBe('receipt 크게 보기')
        await scene.unmount()
    })

    test('이미지를 넘기면 창 이름도 바뀌고, 넘기지 않은 title 은 그대로다', async () => {
        const images = [READY_IMAGE, { ...MAP_IMAGE, caption: '지도' }]
        const scene = await mountScene(await createLightbox(images, { labels: { title: '{name}' } }))

        expect(readTitle()).toBe(FILE_NAME)
        await click(NEXT_BUTTON_SELECTOR)
        expect(readTitle()).toBe('지도')
        await scene.render(await createLightbox(images))
        expect(readTitle()).toBe('이미지 상세 보기')
        await scene.unmount()
    })
})

describe('ImageLightbox 상태 문구의 언어', () => {
    test('LocaleProvider 의 문구를 따르고 한글이 남지 않는다', async () => {
        const { loading, failureMessage } = ENGLISH_LABELS.imageLightbox
        const loadingScene = await readRenderedLabels(withEnglishLabels(await createLightbox([LOADING_IMAGE])))
        const failedScene = await readRenderedLabels(withEnglishLabels(await createLightbox([FAILED_IMAGE])))

        expect(loadingScene.labels).toContain(loading)
        expect(failedScene.labels).toEqual(expect.arrayContaining([failureMessage, `${FILE_NAME}, ${failureMessage}`]))
        expect(findHangulLabels([...loadingScene.labels, ...failedScene.labels])).toEqual([])
        expect(loadingScene.hasLeakedLabels || failedScene.hasLeakedLabels).toBe(false)
    })
})
