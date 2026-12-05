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
 * Indicator group placed on the track: its top in viewport px and its stacked items in document order.
 * Each item lists the indexes of the headings it stands for, in document order. An item of several headings is a folded indicator
 * that stands for its first heading.
 */
export type TrackGroup = {
    top: number
    items: readonly (readonly number[])[]
}

type TrackItem = {
    top: number
    headingIndexes: readonly number[]
}

const TRACK_DISTANCE_TIE_PX = 1e-6

const readFirstHeadingIndex = (item: TrackItem) => item.headingIndexes[0]

const readGroupBottom = (group: TrackGroup, buttonHeight: number) =>
    group.top + group.items.length * (buttonHeight + GROUP_ITEM_GAP_PX) - GROUP_ITEM_GAP_PX

const groupNearbyItems = (items: readonly TrackItem[], buttonHeight: number) =>
    items.reduce<TrackGroup[]>((groups, item) => {
        const matchIndex = groups.findIndex((group) => Math.abs(group.top - item.top) < buttonHeight)

        if (matchIndex === -1) {
            return [...groups, { top: item.top, items: [item.headingIndexes] }]
        }

        return groups.map((group, groupIndex) => (groupIndex === matchIndex ? { ...group, items: [...group.items, item.headingIndexes] } : group))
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

const placeItems = (trackOrderItems: readonly TrackItem[], buttonHeight: number, viewportHeight: number, trackBottom: number) => {
    const documentOrderItems = [...trackOrderItems].sort((left, right) => readFirstHeadingIndex(left) - readFirstHeadingIndex(right))
    const sortedGroups = groupNearbyItems(documentOrderItems, buttonHeight).sort((left, right) => left.top - right.top)

    return pullGroupsUp(pushGroupsDown(sortedGroups, buttonHeight), buttonHeight, viewportHeight, trackBottom)
}

const foldClosestNeighbors = (trackOrderItems: readonly TrackItem[]) => {
    const [firstPair, ...otherPairs] = trackOrderItems.slice(1).map((lower, index) => {
        const upper = trackOrderItems[index]

        return {
            index,
            upper,
            lower,
            distance: lower.top - upper.top,
            firstHeadingIndex: Math.min(readFirstHeadingIndex(upper), readFirstHeadingIndex(lower)),
        }
    })

    if (firstPair === undefined) {
        return trackOrderItems
    }

    const closest = otherPairs.reduce((best, pair) => {
        if (Math.abs(pair.distance - best.distance) > TRACK_DISTANCE_TIE_PX) {
            return pair.distance < best.distance ? pair : best
        }

        return pair.firstHeadingIndex < best.firstHeadingIndex ? pair : best
    }, firstPair)
    const folded = {
        top: readFirstHeadingIndex(closest.upper) < readFirstHeadingIndex(closest.lower) ? closest.upper.top : closest.lower.top,
        headingIndexes: [...closest.upper.headingIndexes, ...closest.lower.headingIndexes].sort((left, right) => left - right),
    }

    return [...trackOrderItems.slice(0, closest.index), folded, ...trackOrderItems.slice(closest.index + 2)]
}

/**
 * Maps headings onto the track and stacks nearby ones into groups.
 * An item sits at `(documentTop - scrollOffset) / documentHeight * viewportHeight`, never above `scrollOffset + TRACK_INSET_PX`.
 * Groups are pushed down so their expanded extents keep `buttonHeight` apart. When the expanded extent of the last group then crosses the
 * viewport bottom, the groups are pulled back up so it ends `TRACK_INSET_PX` above the viewport bottom, so a long document never pushes groups
 * out of the viewport. Layouts whose expanded groups already end inside the viewport are returned unchanged.
 * When the expanded groups cannot fit between both track ends, the two items closest to each other on the track fold into one item, the pair
 * holding the earlier heading first on equal distances, until the groups fit. A folded item sits where its first heading in document order sits.
 * Only when a single item cannot fit either does the top end win.
 * Returns no groups when the document does not scroll.
 */
export const layoutTrack = ({ documentTops, documentHeight, viewportHeight, scrollOffset, buttonHeight }: TrackLayoutInput): TrackGroup[] => {
    if (documentHeight <= viewportHeight) {
        return []
    }

    const trackBottom = viewportHeight - TRACK_INSET_PX
    const trackTop = Math.min(scrollOffset + TRACK_INSET_PX, trackBottom)
    const trackOrderItems = documentTops
        .map((documentTop, index) => ({
            top: Math.max(trackTop, Math.min((documentTop - scrollOffset) / documentHeight, 1) * viewportHeight),
            headingIndexes: [index],
        }))
        .sort((left, right) => left.top - right.top)
    const maximumFittingItemCount = buttonHeight > 0 ? Math.max(1, Math.floor((viewportHeight - trackTop) / buttonHeight)) : trackOrderItems.length
    const unfittableItemCount = Math.max(0, trackOrderItems.length - maximumFittingItemCount)
    const prefoldedItems = Array.from({ length: unfittableItemCount }).reduce<readonly TrackItem[]>(
        (items) => foldClosestNeighbors(items),
        trackOrderItems,
    )

    const placeFittingItems = (items: readonly TrackItem[]): TrackGroup[] => {
        const groups = placeItems(items, buttonHeight, viewportHeight, trackBottom)

        if (items.length <= 1 || groups.every((group) => group.top >= trackTop)) {
            return groups
        }

        return placeFittingItems(foldClosestNeighbors(items))
    }

    return placeFittingItems(prefoldedItems).map((group) => (group.top < trackTop ? { ...group, top: trackTop } : group))
}
