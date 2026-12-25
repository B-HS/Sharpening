import { describe, expect, test } from 'bun:test'
import type { MediaImageProps } from '../components/media-image'
import { LocaleProvider } from '../lib/locale'
import { failImage } from './support/dom-events'
import { mountScene } from './support/mount-scene'
import { useDomEnvironment } from './support/rendered-labels'

const FALLBACK_LABEL = '이미지를 불러올 수 없습니다'
const FAILURE_MESSAGE = '불러오지 못했습니다'
const FILE_NAME = 'receipt.png'
const SLOT_SELECTOR = '[data-slot="media-image"]'

const readFailure = async (props: Partial<MediaImageProps>, localeFailureMessage?: string) => {
    const { MediaImage } = await import('../components/media-image')
    const image = <MediaImage src='/missing.png' alt={FILE_NAME} {...props} />
    const scene = await mountScene(
        localeFailureMessage ? <LocaleProvider labels={{ mediaImage: { failureMessage: localeFailureMessage } }}>{image}</LocaleProvider> : image,
    )
    const hasLeakedLabels = document.querySelector('[labels]') !== null
    await failImage('img')
    const box = document.querySelector(SLOT_SELECTOR)
    const result = { role: box?.getAttribute('role'), name: box?.getAttribute('aria-label'), message: box?.textContent, hasLeakedLabels }
    await scene.unmount()

    return result
}

useDomEnvironment()

describe('MediaImage 실패 문구', () => {
    test('failureMessage 가 없으면 alt, alt 도 비면 fallbackLabel 을 보인다', async () => {
        expect(await readFailure({})).toEqual({ role: 'img', name: FILE_NAME, message: FILE_NAME, hasLeakedLabels: false })
        expect(await readFailure({ alt: '' })).toMatchObject({ name: FALLBACK_LABEL, message: FALLBACK_LABEL })
        expect(await readFailure({ alt: '', fallbackLabel: '표지 없음' })).toMatchObject({ name: '표지 없음', message: '표지 없음' })
        expect(await readFailure({ labels: { failureMessage: '' } })).toMatchObject({ name: FILE_NAME, message: FILE_NAME })
    })

    test('failureMessage 가 있으면 화면에는 문구만 보이고 이름에는 alt 를 함께 남긴다', async () => {
        expect(await readFailure({ labels: { failureMessage: FAILURE_MESSAGE } })).toEqual({
            role: 'img',
            name: `${FILE_NAME}, ${FAILURE_MESSAGE}`,
            message: FAILURE_MESSAGE,
            hasLeakedLabels: false,
        })
    })

    test('alt 가 비면 이름도 문구뿐이다', async () => {
        expect(await readFailure({ alt: '', labels: { failureMessage: FAILURE_MESSAGE } })).toMatchObject({
            name: FAILURE_MESSAGE,
            message: FAILURE_MESSAGE,
        })
    })

    test('LocaleProvider 의 문구를 따르고 labels 가 더 강하다', async () => {
        expect(await readFailure({}, 'Unavailable')).toMatchObject({ name: `${FILE_NAME}, Unavailable`, message: 'Unavailable' })
        expect(await readFailure({ labels: { failureMessage: FAILURE_MESSAGE } }, 'Unavailable')).toMatchObject({ message: FAILURE_MESSAGE })
    })

    test('subSrc 까지 실패한 뒤에만 문구를 보인다', async () => {
        const { MediaImage } = await import('../components/media-image')
        const scene = await mountScene(
            <MediaImage src='/missing.png' subSrc='/spare.png' alt={FILE_NAME} labels={{ failureMessage: FAILURE_MESSAGE }} />,
        )

        await failImage('img')
        expect(document.querySelector('img')?.getAttribute('src')).toBe('/spare.png')
        await failImage('img')
        expect(document.querySelector(SLOT_SELECTOR)?.textContent).toBe(FAILURE_MESSAGE)
        await scene.unmount()
    })
})
