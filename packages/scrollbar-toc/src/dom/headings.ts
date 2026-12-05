import { isHeadingLevel, toHeadingSelector, type HeadingLevel } from '../core/heading-levels'

/**
 * Rendered heading found in the container, with its level and trimmed label.
 */
export type TocHeading = {
    element: HTMLElement
    level: HeadingLevel
    label: string
}

/**
 * Collects the headings of `container` in document order, leaving out `exceptLevels`, headings without text and headings that render no box
 * (`display: none`, the `hidden` attribute or a hidden ancestor). Returns an empty list when every level is excluded.
 */
export const collectHeadings = (container: ParentNode, exceptLevels?: readonly HeadingLevel[]) => {
    const selector = toHeadingSelector(exceptLevels)

    if (selector === '') {
        return []
    }

    return Array.from(container.querySelectorAll(selector)).flatMap((element) => {
        const level = Number(element.tagName.slice(1))
        const label = element.textContent?.trim() ?? ''

        if (!(element instanceof HTMLElement) || !isHeadingLevel(level) || label === '' || element.getClientRects().length === 0) {
            return []
        }

        return [{ element, level, label }]
    })
}

/**
 * Reads the layout position of an element from the top of the document by summing `offsetTop` along its offset parents.
 */
export const readLayoutTop = (element: HTMLElement): number =>
    element.offsetTop + (element.offsetParent instanceof HTMLElement ? readLayoutTop(element.offsetParent) : 0)

/**
 * Reads the sub-pixel position of an element's top from the top of the document.
 */
export const readDocumentTop = (element: Element) => element.getBoundingClientRect().top + window.scrollY
