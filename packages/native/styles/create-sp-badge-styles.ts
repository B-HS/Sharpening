import type { TextStyle, ViewStyle } from 'react-native'
import { SHARPENING_NATIVE_TOKENS } from '../tokens'
import type { SpColorToken, SpTheme } from '../theme/create-sp-theme'
import { createSpTextStyle } from './create-sp-text-style'
import { resolveSpColor, type SpColorRef } from './resolve-sp-color'
import { resolveSpNumericColor } from './resolve-sp-numeric-color'

export const SP_BADGE_VARIANTS = ['default', 'secondary', 'outline', 'signal', 'destructive', 'warning', 'success'] as const

export type SpBadgeVariant = (typeof SP_BADGE_VARIANTS)[number]

const { spacing } = SHARPENING_NATIVE_TOKENS

const BADGE_HEIGHT = spacing.unit * 5
const BADGE_PADDING_X = spacing.unit * 1.5
const BADGE_GAP = spacing.unit

type BadgeVariantStyle = {
    background: SpColorRef
    border: SpColorRef
    label: SpColorToken
    shouldMuteZero: boolean
}

const BADGE_VARIANT_STYLES = {
    default: { background: 'primary', border: 'primary', label: 'primary-foreground', shouldMuteZero: false },
    secondary: { background: 'secondary', border: 'border', label: 'secondary-foreground', shouldMuteZero: true },
    outline: { background: 'transparent', border: 'border', label: 'foreground', shouldMuteZero: true },
    signal: { background: 'transparent', border: 'signal', label: 'signal', shouldMuteZero: true },
    destructive: { background: 'transparent', border: 'destructive', label: 'destructive', shouldMuteZero: true },
    warning: { background: 'transparent', border: 'warning', label: 'warning', shouldMuteZero: true },
    success: { background: 'transparent', border: 'success', label: 'success', shouldMuteZero: true },
} as const satisfies Record<SpBadgeVariant, BadgeVariantStyle>

type SpBadgeStyleOptions = {
    variant: SpBadgeVariant
    value: string | number
}

/**
 * Builds SpBadge styles: 20pt height, control radius, hairline border and a single-line tabular label.
 * A zero value is muted, except on the filled `default` variant where muted text would lose contrast against `primary`.
 */
export const createSpBadgeStyles = (theme: SpTheme, { variant, value }: SpBadgeStyleOptions) => {
    const variantStyle = BADGE_VARIANT_STYLES[variant]

    return {
        container: {
            flexDirection: 'row',
            alignItems: 'center',
            alignSelf: 'flex-start',
            gap: BADGE_GAP,
            height: BADGE_HEIGHT,
            paddingHorizontal: BADGE_PADDING_X,
            borderWidth: theme.hairlineWidth,
            borderColor: resolveSpColor(theme, variantStyle.border),
            borderRadius: theme.radius.control,
            backgroundColor: resolveSpColor(theme, variantStyle.background),
        } satisfies ViewStyle,
        label: {
            ...createSpTextStyle({
                size: '2xs',
                weight: 'medium',
                color: variantStyle.shouldMuteZero ? resolveSpNumericColor(theme, value, variantStyle.label) : theme.colors[variantStyle.label],
            }),
            flexShrink: 1,
        } satisfies TextStyle,
    }
}
