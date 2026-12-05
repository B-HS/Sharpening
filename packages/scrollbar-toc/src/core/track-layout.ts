/**
 * Distance in px kept between each end of the track and the indicator groups.
 */
export const TRACK_INSET_PX = 8

/**
 * Gap in px between the stacked items of one indicator group.
 */
export const GROUP_ITEM_GAP_PX = 4

/**
 * Measurements that place indicator items on the track, which spans the viewport height.
 */
export type TrackLayoutInput = {
    /**
     * Layout position of each heading from the top of the document, in document order.
     */
    documentTops: readonly number[]
    /**
     * Scroll height of the document.
     */
    documentHeight: number
    /**
     * Height of the viewport.
     */
    viewportHeight: number
    /**
     * Height in px of the fixed chrome over the top of the viewport. The track starts `TRACK_INSET_PX` below it.
     */
    scrollOffset: number
    /**
     * Expanded item height in px. Items closer than this on the track share a group, and groups keep this distance between their expanded extents.
     */
    buttonHeight: number
}

/**
 * Indicator group placed on the track: its top in viewport px and the indexes of the headings it stacks, in document order.
 */
export type TrackGroup = {
    top: number
    itemIndexes: readonly number[]
}

const readGroupBottom = (group: TrackGroup, buttonHeight: number) =>
    group.top + group.itemIndexes.length * (buttonHeight + GROUP_ITEM_GAP_PX) - GROUP_ITEM_GAP_PX

const groupNearbyItems = (itemTops: readonly number[], buttonHeight: number) =>
    itemTops.reduce<TrackGroup[]>((groups, top, index) => {
        const matchIndex = groups.findIndex((group) => Math.abs(group.top - top) < buttonHeight)

        if (matchIndex === -1) {
            return [...groups, { top, itemIndexes: [index] }]
        }

        return groups.map((group, groupIndex) => (groupIndex === matchIndex ? { ...group, itemIndexes: [...group.itemIndexes, index] } : group))
    }, [])

const pushGroupsDown = (groups: readonly TrackGroup[], buttonHeight: number) =>
    groups.reduce<TrackGroup[]>((placed, group) => {
        const previous = placed.at(-1)

        if (previous === undefined) {
            return [group]
        }

        const minimumTop = readGroupBottom(previous, buttonHeight) + buttonHeight

        return [...placed, group.top < minimumTop ? { ...group, top: minimumTop } : group]
    }, [])

const pullGroupsUp = (groups: readonly TrackGroup[], buttonHeight: number, viewportHeight: number, trackBottom: number) =>
    groups.reduceRight<TrackGroup[]>((placed, group) => {
        const next = placed[0]
        const bottom = readGroupBottom(group, buttonHeight)

        if (next === undefined) {
            return [bottom > viewportHeight ? { ...group, top: group.top - (bottom - trackBottom) } : group]
        }

        return [bottom + buttonHeight > next.top ? { ...group, top: group.top - (bottom + buttonHeight - next.top) } : group, ...placed]
    }, [])

/**
 * Maps headings onto the track and stacks nearby ones into groups.
 * An item sits at `(documentTop - scrollOffset) / documentHeight * viewportHeight`, never above `scrollOffset + TRACK_INSET_PX`.
 * Groups are pushed down so their expanded extents keep `buttonHeight` apart. When the expanded extent of the last group then crosses the
 * viewport bottom, the groups are pulled back up so it ends `TRACK_INSET_PX` above the viewport bottom, so a long document never pushes groups
 * out of the viewport. Layouts whose expanded groups already end inside the viewport are returned unchanged.
 * When the expanded groups cannot fit between both track ends, the top end wins and the first groups overlap there.
 * Returns no groups when the document does not scroll.
 */
export const layoutTrack = ({ documentTops, documentHeight, viewportHeight, scrollOffset, buttonHeight }: TrackLayoutInput): TrackGroup[] => {
    if (documentHeight <= viewportHeight) {
        return []
    }

    const trackBottom = viewportHeight - TRACK_INSET_PX
    const trackTop = Math.min(scrollOffset + TRACK_INSET_PX, trackBottom)
    const itemTops = documentTops.map((documentTop) =>
        Math.max(trackTop, Math.min((documentTop - scrollOffset) / documentHeight, 1) * viewportHeight),
    )
    const sortedGroups = groupNearbyItems(itemTops, buttonHeight).sort((left, right) => left.top - right.top)
    const fittedGroups = pullGroupsUp(pushGroupsDown(sortedGroups, buttonHeight), buttonHeight, viewportHeight, trackBottom)

    return fittedGroups.map((group) => (group.top < trackTop ? { ...group, top: trackTop } : group))
}
