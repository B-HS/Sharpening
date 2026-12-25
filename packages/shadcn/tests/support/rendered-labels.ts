import { afterAll, beforeAll } from 'bun:test'
import { GlobalRegistrator } from '@happy-dom/global-registrator'
import type { ReactNode } from 'react'

const DOCUMENT_URL = 'http://localhost/'
const TEXT_ATTRIBUTES = ['aria-label', 'aria-roledescription', 'placeholder', 'alt', 'title'] as const

const HANGUL_PATTERN = /[가-힣]/

/**
 * Keeps the labels that still contain Korean text.
 */
export const findHangulLabels = (labels: readonly string[]) => labels.filter((label) => HANGUL_PATTERN.test(label))

const collectTexts = (node: Node): readonly string[] =>
    node.nodeType === Node.TEXT_NODE ? [node.textContent ?? ''] : Array.from(node.childNodes).flatMap(collectTexts)

/**
 * Registers a DOM for the tests of the calling file and removes it afterwards. Import components inside tests, after the DOM exists.
 */
export const useDomEnvironment = () => {
    beforeAll(() => {
        GlobalRegistrator.register({ url: DOCUMENT_URL })
        Reflect.set(globalThis, 'IS_REACT_ACT_ENVIRONMENT', true)
    })

    afterAll(async () => {
        await GlobalRegistrator.unregister()
    })
}

/**
 * Mounts a tree, clicks the given selectors in order, and returns every visible or announced text of the document.
 */
export const readRenderedLabels = async (node: ReactNode, clickSelectors: readonly string[] = []) => {
    const { act } = await import('react')
    const { createRoot } = await import('react-dom/client')
    const container = document.createElement('div')
    document.body.append(container)
    const root = createRoot(container)
    await act(async () => root.render(node))

    for (const selector of clickSelectors) {
        const target = document.querySelector<HTMLElement>(selector)

        if (!target) {
            throw new Error(`클릭할 요소 없음: ${selector}`)
        }

        await act(async () => target.click())
    }

    const attributes = Array.from(document.body.querySelectorAll('*')).flatMap((element) =>
        TEXT_ATTRIBUTES.flatMap((name) => element.getAttribute(name) ?? []),
    )
    const joinedBody = document.body.cloneNode(true)
    joinedBody.normalize()
    const texts = collectTexts(joinedBody)
    const hasLeakedLabels = document.body.querySelector('[labels]') !== null
    await act(async () => root.unmount())
    container.remove()

    return { labels: [...attributes, ...texts], hasLeakedLabels }
}
