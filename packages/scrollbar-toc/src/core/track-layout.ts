/**
 * Gap in px kept between neighboring items that would otherwise touch, as collapsed bars and as expanded labels.
 */
export const ITEM_GAP_PX = 4

/**
 * Height in px of a collapsed bar. Bars closer than this plus `ITEM_GAP_PX` are moved apart, and an expanded label centers on its bar.
 */
export const MARKER_HEIGHT_PX = 2

/**
 * Measurements that place indicator items along the scrollbar track.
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
     * Height in px of the fixed chrome over the top of the viewport, which is also the distance left above a heading after navigation.
     */
    scrollOffset: number
    /**
     * Expanded label height in px. The track holds as many labels as fit before neighbors fold.
     */
    buttonHeight: number
    /**
     * Distance in px between the fixed chrome and the track start, and between the track end and the viewport bottom.
     */
    trackInset: number
    /**
     * Smallest length in px of the scrollbar thumb that travels the track.
     */
    minThumbLength: number
}

/**
 * Indicator item placed on the track. `headingIndexes` lists the headings it stands for in document order: an item of several headings
 * is a folded indicator that stands for its first heading. `markerTop` is the top of its collapsed bar and `labelTop` the top of its
 * expanded label, both in viewport px.
 */
export type TrackItem = {
    headingIndexes: readonly number[]
    markerTop: number
    labelTop: number
}

type TrackCandidate = {
    top: number
    headingIndexes: readonly number[]
}

type PooledLevel = {
    sum: number
    count: number
}

const TRACK_DISTANCE_TIE_PX = 1e-6

const readFirstHeadingIndex = (candidate: TrackCandidate) => candidate.headingIndexes[0]

const foldClosestNeighbors = (trackOrderCandidates: readonly TrackCandidate[]) => {
    const [firstPair, ...otherPairs] = trackOrderCandidates.slice(1).map((lower, index) => {
        const upper = trackOrderCandidates[index]

        return {
            index,
            upper,
            lower,
            distance: lower.top - upper.top,
            firstHeadingIndex: Math.min(readFirstHeadingIndex(upper), readFirstHeadingIndex(lower)),
        }
    })

    if (firstPair === undefined) {
        return trackOrderCandidates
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

    return [...trackOrderCandidates.slice(0, closest.index), folded, ...trackOrderCandidates.slice(closest.index + 2)]
}

const keepMarkersApart = (tops: readonly number[], pitch: number, firstTop: number, lastTop: number) => {
    const pushedDown = tops.reduce<number[]>((placed, top) => {
        const previous = placed.at(-1)

        return [...placed, previous === undefined ? top : Math.max(top, previous + pitch)]
    }, [])

    return pushedDown
        .reduceRight<number[]>((placed, top) => {
            const next = placed[0]

            return [Math.min(top, next === undefined ? lastTop : next - pitch), ...placed]
        }, [])
        .map((top) => Math.max(firstTop, top))
}

const poolDescendingLevels = (levels: readonly PooledLevel[]): readonly PooledLevel[] => {
    const last = levels.at(-1)
    const previous = levels.at(-2)

    if (last === undefined || previous === undefined || previous.sum / previous.count <= last.sum / last.count) {
        return levels
    }

    return poolDescendingLevels([...levels.slice(0, -2), { sum: previous.sum + last.sum, count: previous.count + last.count }])
}

const spreadLabels = (idealTops: readonly number[], pitch: number, firstTop: number, lastTop: number) => {
    const lastStackTop = Math.max(firstTop, lastTop - (idealTops.length - 1) * pitch)

    return idealTops
        .reduce<readonly PooledLevel[]>(
            (levels, idealTop, index) => poolDescendingLevels([...levels, { sum: idealTop - index * pitch, count: 1 }]),
            [],
        )
        .flatMap((level) => Array.from({ length: level.count }, () => level.sum / level.count))
        .map((stackTop, index) => Math.min(Math.max(stackTop, firstTop), lastStackTop) + index * pitch)
}

/**
 * Places headings along the track of a scrollbar and returns one item per indicator, ordered from the track start.
 * The track runs from `scrollOffset + trackInset` to `trackInset` above the viewport bottom. Its thumb is `viewportHeight / documentHeight`
 * of the track long, rounded to whole px and at least `minThumbLength`, and travels the rest of the track over the scroll range.
 * A bar sits where the top of that thumb rests once the window has scrolled to its heading: `(documentTop - scrollOffset)` px of scroll
 * past the track start. Headings above the scroll offset sit at the track start and the last bar ends at the track end.
 * Bars closer than `MARKER_HEIGHT_PX + ITEM_GAP_PX` are moved apart: the upper bar keeps its place and the lower one moves down, or up when
 * the track end is in the way.
 * Expanded labels are `buttonHeight` tall and keep `ITEM_GAP_PX` between them. Each label centers on its bar, and labels that would overlap
 * shift as a stack by the smallest total squared distance, staying inside the track.
 * When the labels cannot fit the track, the two items closest to each other on the track fold into one item, the pair holding the earlier
 * heading first on equal distances, until they fit. A folded item sits where its first heading in document order sits.
 * Only when a single label cannot fit either does the track start win.
 * Returns no items when the document does not scroll.
 */
export const layoutTrack = ({
    documentTops,
    documentHeight,
    viewportHeight,
    scrollOffset,
    buttonHeight,
    trackInset,
    minThumbLength,
}: TrackLayoutInput): TrackItem[] => {
    if (documentHeight <= viewportHeight) {
        return []
    }

    const trackEnd = viewportHeight - trackInset
    const trackStart = Math.min(scrollOffset + trackInset, trackEnd)
    const trackLength = trackEnd - trackStart
    const thumbLength = Math.min(trackLength, Math.max(minThumbLength, Math.round((viewportHeight / documentHeight) * trackLength)))
    const thumbTravelPerScrollPx = (trackLength - thumbLength) / (documentHeight - viewportHeight)
    const lastMarkerTop = Math.max(trackStart, trackEnd - MARKER_HEIGHT_PX)
    const trackOrderCandidates = documentTops
        .map((documentTop, index) => ({
            top: Math.min(lastMarkerTop, trackStart + Math.max(0, documentTop - scrollOffset) * thumbTravelPerScrollPx),
            headingIndexes: [index],
        }))
        .sort((left, right) => left.top - right.top)
    const fittingItemCount = Math.max(1, Math.floor((trackLength + ITEM_GAP_PX) / (Math.max(buttonHeight, MARKER_HEIGHT_PX) + ITEM_GAP_PX)))
    const fittingCandidates = Array.from({ length: Math.max(0, trackOrderCandidates.length - fittingItemCount) }).reduce<readonly TrackCandidate[]>(
        (candidates) => foldClosestNeighbors(candidates),
        trackOrderCandidates,
    )
    const markerTops = keepMarkersApart(
        fittingCandidates.map((candidate) => candidate.top),
        MARKER_HEIGHT_PX + ITEM_GAP_PX,
        trackStart,
        lastMarkerTop,
    )
    const labelTops = spreadLabels(
        markerTops.map((markerTop) => markerTop + (MARKER_HEIGHT_PX - buttonHeight) / 2),
        buttonHeight + ITEM_GAP_PX,
        trackStart,
        Math.max(trackStart, trackEnd - buttonHeight),
    )

    return fittingCandidates.map((candidate, index) => ({
        headingIndexes: candidate.headingIndexes,
        markerTop: markerTops[index],
        labelTop: labelTops[index],
    }))
}
