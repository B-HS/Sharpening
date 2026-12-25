import { act } from 'react'

const findElement = (selector: string) => {
    const element = document.querySelector<HTMLElement>(selector)

    if (!element) {
        throw new Error(`이벤트를 보낼 요소 없음: ${selector}`)
    }

    return element
}

const send = async (selector: string, event: Event) => {
    await act(async () => {
        findElement(selector).dispatchEvent(event)
    })

    return event.defaultPrevented
}

/**
 * Presses a key on an element. Returns whether a handler prevented the default action.
 */
export const pressKey = (selector: string, key: string, init: KeyboardEventInit = {}) =>
    send(selector, new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init }))

/**
 * Sends the mouse events up to `mousedown`. Returns whether a handler kept the focus where it is.
 */
export const pressMouse = async (selector: string) => {
    await send(selector, new PointerEvent('pointerdown', { button: 0, bubbles: true, cancelable: true }))

    return send(selector, new MouseEvent('mousedown', { button: 0, bubbles: true, cancelable: true }))
}

/**
 * Clicks an element.
 */
export const click = (selector: string) => send(selector, new MouseEvent('click', { button: 0, bubbles: true, cancelable: true }))

/**
 * Finishes the download of an image.
 */
export const loadImage = (selector: string) => send(selector, new Event('load'))

/**
 * Fails the download of an image.
 */
export const failImage = (selector: string) => send(selector, new Event('error'))

/**
 * Sends the blur an input gets when the whole window loses focus. The input stays the active element.
 */
export const blurWindow = (selector: string) => send(selector, new FocusEvent('focusout', { bubbles: true }))

/**
 * Moves the focus to an element.
 */
export const moveFocus = (selector: string) => act(async () => findElement(selector).focus())

/**
 * Replaces the text of an input the way typing does.
 */
export const typeText = async (selector: string, text: string) => {
    const input = findElement(selector)

    await act(async () => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, text)
        input.dispatchEvent(new Event('input', { bubbles: true }))
    })
}

/**
 * Waits for the timers that overlays use to add listeners and to return the focus.
 */
export const waitForTimers = () =>
    act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 1))
    })
