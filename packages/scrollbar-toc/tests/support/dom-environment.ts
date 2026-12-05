import { afterAll, afterEach, beforeAll, mock } from 'bun:test'
import { GlobalRegistrator } from '@happy-dom/global-registrator'

const DOM_URL = 'http://localhost/'
const VIEWPORT_WIDTH_PX = 1440
const HEADING_BOX_WIDTH_PX = 600
const HEADING_BOX_HEIGHT_PX = 24
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'
const ALWAYS_MATCHING_QUERY = 'all'

/**
 * Viewport height of the DOM environment, which is also the track height of the indicator.
 */
export const VIEWPORT_HEIGHT_PX = 900

/**
 * Registers happy-dom globals before the first test of the calling file and removes them after its last test,
 * so DOM globals never leak into the other test files of the same `bun test` run. Every test starts from an empty document at scroll `0`.
 */
export const useDomEnvironment = () => {
    beforeAll(() => {
        GlobalRegistrator.register({ url: DOM_URL, width: VIEWPORT_WIDTH_PX, height: VIEWPORT_HEIGHT_PX })
    })

    afterEach(() => {
        document.head.innerHTML = ''
        document.body.innerHTML = ''
        document.documentElement.removeAttribute('style')
        document.documentElement.removeAttribute('dir')
        Reflect.deleteProperty(document.documentElement, 'scrollHeight')
        window.scrollTo({ top: 0 })
    })

    afterAll(async () => {
        await GlobalRegistrator.unregister()
    })
}

/**
 * Makes the document `height` px tall for scroll range and track measurements.
 */
export const setDocumentHeight = (height: number) => {
    Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value: height })
}

/**
 * Places a heading at `documentTop` px from the document top: `getBoundingClientRect` follows the window scroll with sub-pixel precision
 * and `offsetTop` reports the rounded layout position, as browsers do.
 */
export const placeHeading = (heading: HTMLElement, documentTop: number) => {
    Object.defineProperty(heading, 'offsetParent', { configurable: true, get: () => null })
    Object.defineProperty(heading, 'offsetTop', { configurable: true, get: () => Math.round(documentTop) })
    Object.defineProperty(heading, 'getBoundingClientRect', {
        configurable: true,
        value: () => new DOMRect(0, documentTop - window.scrollY, HEADING_BOX_WIDTH_PX, HEADING_BOX_HEIGHT_PX),
    })
}

/**
 * Makes a heading report no layout box, as an element under `display: none` does.
 */
export const hideHeading = (heading: HTMLElement) => {
    Object.defineProperty(heading, 'getClientRects', { configurable: true, value: () => [] })
}

/**
 * Appends an `article` holding one heading per entry, placed at its document top, and returns the article with its headings.
 */
export const mountArticle = (headings: readonly { tag?: string; text: string; documentTop: number }[]) => {
    const article = document.createElement('article')
    const elements = headings.map(({ tag = 'h2', text, documentTop }) => {
        const heading = document.createElement(tag)
        heading.textContent = text
        placeHeading(heading, documentTop)
        return heading
    })
    article.append(...elements)
    document.body.append(article)

    return { article, headings: elements }
}

/**
 * Replaces `window.scrollTo` with a mock that records each call and moves the window instantly. Restore it with the returned function.
 */
export const recordWindowScrolls = () => {
    const originalScrollTo = window.scrollTo
    const moveWindow = originalScrollTo.bind(window)
    const scrollTo = mock((options?: ScrollToOptions | number, y?: number) => {
        const top = typeof options === 'number' ? y : options?.top
        moveWindow({ top: top ?? 0 })
    })
    window.scrollTo = scrollTo

    return {
        readOptions: () => scrollTo.mock.calls.flatMap(([options]) => (typeof options === 'object' ? [options] : [])),
        restore: () => {
            window.scrollTo = originalScrollTo
        },
    }
}

/**
 * Makes `matchMedia('(prefers-reduced-motion: reduce)')` match. Call the returned callback to restore the original.
 */
export const emulateReducedMotion = () => {
    const originalMatchMedia = window.matchMedia
    const matchMedia = originalMatchMedia.bind(window)
    window.matchMedia = (query: string) => matchMedia(query === REDUCED_MOTION_QUERY ? ALWAYS_MATCHING_QUERY : query)

    return () => {
        window.matchMedia = originalMatchMedia
    }
}

/**
 * Resolves after the next animation frame callback ran.
 */
export const waitForFrame = () => new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()))

/**
 * Scrolls the window to `top`, fires `scroll` and waits for the frame that syncs the active item.
 */
export const scrollWindowTo = async (top: number) => {
    window.scrollTo({ top })
    window.dispatchEvent(new Event('scroll'))
    await waitForFrame()
}

/**
 * Reads the label, level and active state of every rendered indicator item in DOM order.
 */
export const readIndicatorItems = () =>
    Array.from(document.querySelectorAll('[data-bscroll-toc="true"]')).map((item) => ({
        label: item.textContent,
        level: item.getAttribute('data-heading-level'),
        isActive: item.getAttribute('data-active') === 'true' && item.getAttribute('aria-current') === 'location',
    }))
