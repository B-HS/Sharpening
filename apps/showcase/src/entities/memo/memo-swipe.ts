export const MEMO_SWIPE_ACTIONS_WIDTH_PX = 168

const OPEN_THRESHOLD_RATIO = 0.4
const DIRECTION_LOCK_PX = 8

export const isHorizontalSwipe = (deltaX: number, deltaY: number) => Math.abs(deltaX) > DIRECTION_LOCK_PX && Math.abs(deltaX) > Math.abs(deltaY)

export const clampSwipeOffset = (startOffset: number, deltaX: number) => Math.min(0, Math.max(-MEMO_SWIPE_ACTIONS_WIDTH_PX, startOffset + deltaX))

export const shouldOpenSwipe = (offset: number, wasOpen: boolean) => {
    const openRatio = Math.abs(offset) / MEMO_SWIPE_ACTIONS_WIDTH_PX

    return wasOpen ? openRatio > 1 - OPEN_THRESHOLD_RATIO : openRatio > OPEN_THRESHOLD_RATIO
}
