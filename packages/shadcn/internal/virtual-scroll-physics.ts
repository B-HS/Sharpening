export type ThumbMetrics = {
    canScroll: boolean
    thumbSize: number
    thumbOffset: number
    maxScroll: number
}

export type PointerVelocitySample = {
    position: number
    timeMs: number
}

export type InertiaStepResult = {
    position: number
    velocityPxPerMs: number
    isStopped: boolean
}

const FRAME_MS = 16.667
const VELOCITY_WINDOW_MS = 80

/**
 * Distance in px between each end of a scrollbar track element and the range its thumb travels.
 */
export const SCROLL_TRACK_MARGIN_PX = 4

/**
 * Smallest length in px of a scrollbar thumb.
 */
export const SCROLL_THUMB_MIN_SIZE_PX = 28

/**
 * Computes custom virtual scrollbar thumb size and translation offset.
 */
export const computeThumbMetrics = (
    scrollPos: number,
    viewportSize: number,
    contentSize: number,
    trackSize: number,
    minThumbSize = SCROLL_THUMB_MIN_SIZE_PX,
): ThumbMetrics => {
    const maxScroll = Math.max(0, contentSize - viewportSize)

    if (maxScroll <= 1 || viewportSize <= 0 || contentSize <= 0 || trackSize <= 0) {
        return {
            canScroll: false,
            thumbSize: 0,
            thumbOffset: 0,
            maxScroll: 0,
        }
    }

    const ratio = viewportSize / contentSize
    const thumbSize = Math.min(trackSize, Math.max(minThumbSize, Math.round(ratio * trackSize)))
    const progress = Math.max(0, Math.min(1, scrollPos / maxScroll))
    const maxOffset = Math.max(0, trackSize - thumbSize)
    const thumbOffset = progress * maxOffset

    return {
        canScroll: true,
        thumbSize,
        thumbOffset,
        maxScroll,
    }
}

/**
 * Estimates clamped pointer release velocity in pixels per millisecond from recent samples.
 */
export const computeReleaseVelocity = (samples: readonly PointerVelocitySample[], nowMs: number, maxVelocityPxPerMs = 3.2): number => {
    if (samples.length < 2) {
        return 0
    }

    const recent = samples.filter((sample) => nowMs - sample.timeMs <= VELOCITY_WINDOW_MS)
    const active = recent.length >= 2 ? recent : samples.slice(-2)
    const first = active[0]
    const last = active[active.length - 1]

    if (!first || !last) {
        return 0
    }

    const dt = last.timeMs - first.timeMs

    if (dt <= 0) {
        return 0
    }

    const rawVelocity = (last.position - first.position) / dt
    return Math.max(-maxVelocityPxPerMs, Math.min(maxVelocityPxPerMs, rawVelocity))
}

/**
 * Advances one frame of frame-rate-independent exponential friction inertia within bounds.
 */
export const stepInertiaFrame = (
    position: number,
    velocityPxPerMs: number,
    dtMs: number,
    minBound: number,
    maxBound: number,
    frictionPerFrame = 0.94,
    stopThresholdPxPerMs = 0.02,
): InertiaStepResult => {
    const clampedDt = Math.max(0, Math.min(64, dtMs))

    if (Math.abs(velocityPxPerMs) < stopThresholdPxPerMs || clampedDt === 0) {
        const clampedPos = Math.max(minBound, Math.min(maxBound, position))
        return {
            position: clampedPos,
            velocityPxPerMs: 0,
            isStopped: true,
        }
    }

    const rawNextPos = position + velocityPxPerMs * clampedDt
    const clampedNextPos = Math.max(minBound, Math.min(maxBound, rawNextPos))

    if (clampedNextPos !== rawNextPos) {
        return {
            position: clampedNextPos,
            velocityPxPerMs: 0,
            isStopped: true,
        }
    }

    const decayFactor = Math.pow(frictionPerFrame, clampedDt / FRAME_MS)
    const nextVelocity = velocityPxPerMs * decayFactor
    const isStopped = Math.abs(nextVelocity) < stopThresholdPxPerMs

    return {
        position: clampedNextPos,
        velocityPxPerMs: isStopped ? 0 : nextVelocity,
        isStopped,
    }
}

/**
 * Determines whether a vertical mouse wheel delta should translate into horizontal scroll without trapping document scroll at edges.
 */
export const shouldTranslateWheelToHorizontal = (deltaX: number, deltaY: number, scrollLeft: number, maxScrollLeft: number): boolean => {
    if (maxScrollLeft <= 1) {
        return false
    }

    if (Math.abs(deltaY) <= Math.abs(deltaX) || deltaY === 0) {
        return false
    }

    const isScrollingRight = deltaY > 0
    const isAtRightEdge = scrollLeft >= maxScrollLeft - 1
    const isAtLeftEdge = scrollLeft <= 1

    if (isScrollingRight && isAtRightEdge) {
        return false
    }

    if (!isScrollingRight && isAtLeftEdge) {
        return false
    }

    return true
}
