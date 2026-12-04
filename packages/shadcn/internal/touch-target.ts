/**
 * Centers a touch-minimum (44px) `::after` hit area on a small control while a coarse pointer is active.
 * The owning element must establish a containing block (`relative` or `absolute`).
 */
export const COARSE_POINTER_TOUCH_TARGET =
    'pointer-coarse:after:absolute pointer-coarse:after:top-1/2 pointer-coarse:after:left-1/2 pointer-coarse:after:size-(--sp-dim-touch-min) pointer-coarse:after:-translate-1/2'

/**
 * Spaces adjacent 24px icon buttons so their touch-minimum hit areas meet without overlapping while a coarse pointer is active.
 */
export const COARSE_POINTER_ICON_XS_ROW_GAP = 'pointer-coarse:gap-5'
