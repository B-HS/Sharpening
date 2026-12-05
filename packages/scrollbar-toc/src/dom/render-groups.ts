import { GROUP_ITEM_GAP_PX, type TrackGroup } from '../core/track-layout'
import type { TocHeading } from './headings'

/**
 * `data-slot` value of every indicator group element.
 */
export const GROUP_SLOT = 'scrollbar-toc-group'
const ITEM_ATTRIBUTE = 'data-bscroll-toc'

/**
 * Indicator button rendered for a heading. Headings folded into one indicator share its button.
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
 * Creates the indicator DOM: one fixed `div[data-slot='scrollbar-toc-group']` per track group, stacking one
 * `button[type='button'][data-bscroll-toc='true'][data-heading-level]` per track item. A button stands for the first heading of its item:
 * it carries that heading's text and level and navigates to it. A folded item of several headings also carries
 * `data-heading-count` with the number of headings. Groups sit `inlineEndOffset` px from the inline end of the viewport.
 * Returns the detached groups and one entry per placed heading in document order.
 */
export const renderGroups = (groups: readonly TrackGroup[], headings: readonly TocHeading[], options: RenderGroupsOptions) => {
    if (groups.length === 0) {
        return { groupElements: [], entries: [] }
    }

    const createItemButton = (headingIndexes: readonly number[]) => {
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

        button.addEventListener('click', () => options.onNavigate(heading.element))

        return [{ button, headingIndexes }]
    }

    const renderedGroups = groups.map((group) => ({ top: group.top, itemButtons: group.items.flatMap((item) => createItemButton(item)) }))
    const buttonByHeadingIndex = new Map(
        renderedGroups.flatMap(({ itemButtons }) =>
            itemButtons.flatMap(({ button, headingIndexes }) => headingIndexes.map((headingIndex) => [headingIndex, button] as const)),
        ),
    )
    const entries = headings.flatMap((heading, index) => {
        const button = buttonByHeadingIndex.get(index)

        return button === undefined ? [] : [{ button, heading }]
    })

    const groupElements = renderedGroups.map(({ top, itemButtons }) => {
        const groupElement = document.createElement('div')
        groupElement.dataset.slot = GROUP_SLOT
        groupElement.style.position = 'fixed'
        groupElement.style.top = `${top}px`
        groupElement.style.setProperty(options.isRightToLeft ? 'left' : 'right', `${options.inlineEndOffset}px`)
        groupElement.style.display = 'flex'
        groupElement.style.flexDirection = 'column'
        groupElement.style.alignItems = 'flex-end'
        groupElement.style.gap = `${GROUP_ITEM_GAP_PX}px`
        groupElement.append(...itemButtons.map(({ button }) => button))

        return groupElement
    })

    return { groupElements, entries }
}
