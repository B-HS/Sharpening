import { SHARPNING_NATIVE_TOKENS } from '../tokens'

/**
 * Returns the hit slop per side needed to grow a control of the given visual height to the 44pt touch minimum.
 */
export const getSpTouchSlop = (visualHeight: number) => Math.max(0, (SHARPNING_NATIVE_TOKENS.dimensions['touch-min'] - visualHeight) / 2)
