import { GROUP_ITEM_GAP_PX, type TrackGroup } from '../core/track-layout'
import type { TocHeading } from './headings'

/**
 * `data-slot` value of every indicator group element.
 */
export const GROUP_SLOT = 'scrollbar-toc-group'
const ITEM_ATTRIBUTE = 'data-bscroll-toc'

/**
 * Indicator button rendered for a heading.
 */
export type TocEntry = {
    button: HTMLButtonElement
    heading: TocHeading
}

/**
 * Placement and behavior shared by every rendered group.
 */
export type RenderGroupsOptions = {
    inlineEndOffset: number
    isRightToLeft: boolean
    onNavigate: (heading: HTMLElement) => void
}

/**
 * Creates the indicator DOM: one fixed `div[data-slot='scrollbar-toc-group']` per track group, stacking
 * `button[type='button'][data-bscroll-toc='true'][data-heading-level]` items labelled with the heading text.
 * Groups sit `inlineEndOffset` px from the inline end of the viewport. Returns the detached groups and the entries in document order.
 */
export const renderGroups = (groups: readonly TrackGroup[], headings: readonly TocHeading[], options: RenderGroupsOptions) => {
    if (groups.length === 0) {
        return { groupElements: [], entries: [] }
    }

    const entries = headings.map((heading) => {
        const button = document.createElement('button')
        button.type = 'button'
        button.textContent = heading.label
        button.setAttribute(ITEM_ATTRIBUTE, 'true')
        button.dataset.headingLevel = String(heading.level)
        button.addEventListener('click', () => options.onNavigate(heading.element))

        return { button, heading }
    })

    const groupElements = groups.map((group) => {
        const groupElement = document.createElement('div')
        groupElement.dataset.slot = GROUP_SLOT
        groupElement.style.position = 'fixed'
        groupElement.style.top = `${group.top}px`
        groupElement.style.setProperty(options.isRightToLeft ? 'left' : 'right', `${options.inlineEndOffset}px`)
        groupElement.style.display = 'flex'
        groupElement.style.flexDirection = 'column'
        groupElement.style.alignItems = 'flex-end'
        groupElement.style.gap = `${GROUP_ITEM_GAP_PX}px`
        groupElement.append(...group.itemIndexes.flatMap((index) => entries[index]?.button ?? []))

        return groupElement
    })

    return { groupElements, entries }
}
