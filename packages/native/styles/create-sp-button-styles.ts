import type { TextStyle, ViewStyle } from 'react-native'
import { SHARPENING_NATIVE_TOKENS } from '../tokens'
import type { SpTheme } from '../theme/create-sp-theme'
import { createSpTextStyle, type SpTextSize } from './create-sp-text-style'
import { getSpTouchSlop } from './get-sp-touch-slop'
import { resolveSpColor, type SpColorRef } from './resolve-sp-color'
import { SP_DISABLED_OPACITY } from './sp-disabled-opacity'

export const SP_BUTTON_VARIANTS = ['default', 'outline', 'secondary', 'ghost', 'destructive', 'signal'] as const

export const SP_BUTTON_SIZES = ['xs', 'sm', 'default', 'lg', 'icon-xs', 'icon-sm', 'icon', 'icon-lg'] as const

export type SpButtonVariant = (typeof SP_BUTTON_VARIANTS)[number]

export type SpButtonSize = (typeof SP_BUTTON_SIZES)[number]

const { dimensions, spacing } = SHARPENING_NATIVE_TOKENS

const PRESSED_OPACITY = 0.9
const PRESSED_OFFSET_Y = 1
const CONTENT_GAP = spacing.unit * 1.5

type ButtonVariantColors = {
    background: SpColorRef
    border: SpColorRef
    label: SpColorRef
    pressedBackground: SpColorRef | null
}

const BUTTON_VARIANT_COLORS = {
    default: { background: 'primary', border: 'transparent', label: 'primary-foreground', pressedBackground: null },
    outline: { background: 'transparent', border: 'border', label: 'foreground', pressedBackground: 'border' },
    secondary: { background: 'secondary', border: 'transparent', label: 'secondary-foreground', pressedBackground: null },
    ghost: { background: 'transparent', border: 'transparent', label: 'foreground', pressedBackground: 'border' },
    destructive: { background: 'transparent', border: 'destructive', label: 'destructive', pressedBackground: 'border' },
    signal: { background: 'signal', border: 'transparent', label: 'signal-foreground', pressedBackground: null },
} as const satisfies Record<SpButtonVariant, ButtonVariantColors>

type ButtonSizeMetrics = {
    height: number
    paddingHorizontal: number
    labelSize: SpTextSize
    isIconOnly: boolean
}

const BUTTON_SIZE_METRICS = {
    xs: { height: dimensions['control-xs'], paddingHorizontal: spacing.unit * 2, labelSize: '2xs', isIconOnly: false },
    sm: { height: dimensions['control-sm'], paddingHorizontal: spacing.unit * 2.5, labelSize: '2xs', isIconOnly: false },
    default: { height: dimensions['control-md'], paddingHorizontal: spacing.unit * 3, labelSize: 'xs', isIconOnly: false },
    lg: { height: dimensions['control-lg'], paddingHorizontal: spacing.unit * 4, labelSize: 'xs', isIconOnly: false },
    'icon-xs': { height: dimensions['control-xs'], paddingHorizontal: 0, labelSize: '2xs', isIconOnly: true },
    'icon-sm': { height: dimensions['control-sm'], paddingHorizontal: 0, labelSize: 'xs', isIconOnly: true },
    icon: { height: dimensions['control-md'], paddingHorizontal: 0, labelSize: 'xs', isIconOnly: true },
    'icon-lg': { height: dimensions['control-lg'], paddingHorizontal: 0, labelSize: 'xs', isIconOnly: true },
} as const satisfies Record<SpButtonSize, ButtonSizeMetrics>

type SpButtonStyleOptions = {
    variant: SpButtonVariant
    size: SpButtonSize
    isDisabled: boolean
}

/**
 * Builds SpButton styles: control radius, hairline border, token colors, no shadow and a hit slop reaching 44pt.
 */
export const createSpButtonStyles = (theme: SpTheme, { variant, size, isDisabled }: SpButtonStyleOptions) => {
    const colors = BUTTON_VARIANT_COLORS[variant]
    const metrics = BUTTON_SIZE_METRICS[size]
    const pressedOffset = [{ translateY: PRESSED_OFFSET_Y }]

    return {
        isIconOnly: metrics.isIconOnly,
        hitSlop: getSpTouchSlop(metrics.height),
        container: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: CONTENT_GAP,
            height: metrics.height,
            width: metrics.isIconOnly ? metrics.height : undefined,
            paddingHorizontal: metrics.paddingHorizontal,
            borderWidth: theme.hairlineWidth,
            borderColor: resolveSpColor(theme, colors.border),
            borderRadius: theme.radius.control,
            backgroundColor: resolveSpColor(theme, colors.background),
            opacity: isDisabled ? SP_DISABLED_OPACITY : 1,
        } satisfies ViewStyle,
        pressedContainer: (colors.pressedBackground === null
            ? { opacity: PRESSED_OPACITY, transform: pressedOffset }
            : { backgroundColor: resolveSpColor(theme, colors.pressedBackground), transform: pressedOffset }) satisfies ViewStyle,
        label: {
            ...createSpTextStyle({ size: metrics.labelSize, weight: 'medium', color: resolveSpColor(theme, colors.label) }),
            flexShrink: 1,
        } satisfies TextStyle,
    }
}
