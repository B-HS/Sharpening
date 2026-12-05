/**
 * Remembered navigation to a heading whose scroll target is limited to the document end.
 */
export type PinnedHeading<Key> = {
    key: Key
    hasReachedDocumentEnd: boolean
}

/**
 * Heading that can become active, with its current scroll target.
 */
export type ActiveHeadingCandidate<Key> = {
    key: Key
    scrollTarget: number
}

/**
 * Scroll state that decides the active heading.
 */
export type ActiveHeadingInput<Key> = {
    /**
     * Headings in document order.
     */
    candidates: readonly ActiveHeadingCandidate<Key>[]
    scrollY: number
    maxScrollY: number
    pinned: PinnedHeading<Key> | null
}

const advancePinnedHeading = <Key>(pinned: PinnedHeading<Key> | null, isAtDocumentEnd: boolean) => {
    if (pinned === null) {
        return null
    }

    if (isAtDocumentEnd) {
        return { ...pinned, hasReachedDocumentEnd: true }
    }

    return pinned.hasReachedDocumentEnd ? null : pinned
}

/**
 * Pins a navigation whose scroll target is limited to the document end, so the clicked heading stays active there. Returns `null` otherwise.
 */
export const pinNavigationTarget = <Key>(key: Key, scrollTarget: number, maxScrollY: number): PinnedHeading<Key> | null =>
    scrollTarget >= maxScrollY ? { key, hasReachedDocumentEnd: false } : null

/**
 * Resolves the active heading: the last candidate whose scroll target is at or above `scrollY`, or `null` before the first one.
 * While the window rests at the document end, a pinned candidate that cannot scroll further stays active instead.
 * The pin is released once the window leaves the document end after reaching it. Returns the next pin state together with the active key.
 */
export const resolveActiveHeading = <Key>({ candidates, scrollY, maxScrollY, pinned }: ActiveHeadingInput<Key>) => {
    const isAtDocumentEnd = scrollY >= maxScrollY
    const nextPinned = advancePinnedHeading(pinned, isAtDocumentEnd)
    const pinnedCandidate = isAtDocumentEnd && nextPinned !== null ? candidates.find((candidate) => candidate.key === nextPinned.key) : undefined

    if (pinnedCandidate !== undefined && pinnedCandidate.scrollTarget >= maxScrollY) {
        return { activeKey: pinnedCandidate.key, pinned: nextPinned }
    }

    return {
        activeKey: candidates.reduce<Key | null>((activeKey, candidate) => (candidate.scrollTarget <= scrollY ? candidate.key : activeKey), null),
        pinned: nextPinned,
    }
}
