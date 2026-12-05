/**
 * Measurements that decide where navigating to a heading scrolls the window.
 */
export type ScrollTargetInput = {
    /**
     * Position of the heading top from the top of the document, sub-pixel precision kept.
     */
    documentTop: number
    /**
     * Distance in px left between the viewport top and the heading after navigation.
     */
    scrollOffset: number
    /**
     * Largest scroll position of the document.
     */
    maxScrollY: number
}

/**
 * Returns the largest window scroll position of a document, or `0` when it does not scroll.
 */
export const resolveMaxScrollY = (documentHeight: number, viewportHeight: number) => Math.max(0, documentHeight - viewportHeight)

/**
 * Returns the scroll position that puts the heading top `scrollOffset` px below the viewport top.
 * The value is rounded down so the heading never slides under fixed chrome, and limited to `0..maxScrollY`.
 */
export const resolveScrollTarget = ({ documentTop, scrollOffset, maxScrollY }: ScrollTargetInput) =>
    Math.max(0, Math.min(Math.floor(documentTop - scrollOffset), maxScrollY))
