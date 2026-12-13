import type { TrackItem } from '../core/track-layout'
import type { TocHeading } from './headings'

/**
 * `data-slot` value of the element that holds every indicator item of one indicator.
 */
export const INDICATOR_SLOT = 'scrollbar-toc'

/**
 * Custom property set on every item: the distance in px from the top of its collapsed bar to the top of its expanded label.
 */
export const LABEL_OFFSET_PROPERTY = '--scrollbar-toc-label-offset'

const ITEM_ATTRIBUTE = 'data-bscroll-toc'

/**
 * Indicator button rendered for a heading. Headings folded into one indicator share its button.
 */
export type TocEntry = {
    button: HTMLButtonElement
    heading: TocHeading
}

/**
 * Placement and behavior shared by every rendered item.
 */
export type RenderItemsOptions = {
    inlineEndOffset: number
    isRightToLeft: boolean
    onNavigate: (heading: HTMLElement) => void
}

/**
 * Creates the indicator DOM: one fixed `div[data-slot='scrollbar-toc']` holding one fixed
 * `button[type='button'][data-bscroll-toc='true'][data-heading-level]` per track item, in track order.
 * A button stands for the first heading of its item: it carries that heading's text and level and navigates to it. A folded item of
 * several headings also carries `data-heading-count` with the number of headings.
 * Each button sits at the top of its collapsed bar, `inlineEndOffset` px from the inline end of the viewport, and carries
 * `--scrollbar-toc-label-offset`, the distance to move it by while it shows as an expanded label.
 * Returns the detached indicator element, or `null` when there is no item, and one entry per placed heading in document order.
 */
export const renderItems = (items: readonly TrackItem[], headings: readonly TocHeading[], options: RenderItemsOptions) => {
    const inlineEndSide = options.isRightToLeft ? 'left' : 'right'
    const itemButtons = items.flatMap(({ headingIndexes, markerTop, labelTop }) => {
        const heading = headings[headingIndexes[0]]

        if (heading === undefined) {
            return []
        }

        const button = document.createElement('button')
        button.type = 'button'
        button.textContent = heading.label
        button.setAttribute(ITEM_ATTRIBUTE, 'true')
        button.dataset.headingLevel = String(heading.level)

        if (headingIndexes.length > 1) {
            button.dataset.headingCount = String(headingIndexes.length)
        }

        button.style.position = 'fixed'
        button.style.top = `${markerTop}px`
        button.style.setProperty(inlineEndSide, `${options.inlineEndOffset}px`)
        button.style.setProperty(LABEL_OFFSET_PROPERTY, `${labelTop - markerTop}px`)
        button.addEventListener('click', () => options.onNavigate(heading.element))

        return [{ button, headingIndexes }]
    })

    if (itemButtons.length === 0) {
        return { indicatorElement: null, entries: [] }
    }

    const buttonByHeadingIndex = new Map(
        itemButtons.flatMap(({ button, headingIndexes }) => headingIndexes.map((headingIndex) => [headingIndex, button] as const)),
    )
    const entries = headings.flatMap((heading, index) => {
        const button = buttonByHeadingIndex.get(index)

        return button === undefined ? [] : [{ button, heading }]
    })
    const indicatorElement = document.createElement('div')
    indicatorElement.dataset.slot = INDICATOR_SLOT
    indicatorElement.style.position = 'fixed'
    indicatorElement.style.top = '0px'
    indicatorElement.style.setProperty(inlineEndSide, '0px')
    indicatorElement.append(...itemButtons.map(({ button }) => button))

    return { indicatorElement, entries }
}
