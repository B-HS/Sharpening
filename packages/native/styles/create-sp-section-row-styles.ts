import type { ViewStyle } from 'react-native'
import { SHARPENING_NATIVE_TOKENS } from '../tokens'
import type { SpTheme } from '../theme/create-sp-theme'
import { createSpTextStyle } from './create-sp-text-style'
import { resolveSpNumericColor } from './resolve-sp-numeric-color'

const { dimensions, spacing } = SHARPENING_NATIVE_TOKENS

const ROW_GAP = spacing.inset
const ROW_PADDING_Y = spacing.unit * 2
const LEADING_GAP = spacing.unit * 2.5
const TRAILING_GAP = spacing.unit * 1.5

type SpSectionRowStyleOptions = {
    isLast: boolean
    value: string | number | undefined
}

/**
 * Builds SpSectionRow styles: full-bleed row with a hairline bottom divider removed on the last row and a tabular value.
 */
export const createSpSectionRowStyles = (theme: SpTheme, { isLast, value }: SpSectionRowStyleOptions) => ({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: ROW_GAP,
        minHeight: dimensions['touch-min'],
        paddingVertical: ROW_PADDING_Y,
        paddingHorizontal: spacing.inset,
        borderBottomWidth: isLast ? 0 : theme.hairlineWidth,
        borderBottomColor: theme.colors.border,
        backgroundColor: theme.colors.card,
    } satisfies ViewStyle,
    pressedContainer: {
        backgroundColor: theme.colors.muted,
    } satisfies ViewStyle,
    leading: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: LEADING_GAP,
        flexShrink: 1,
        minWidth: 0,
    } satisfies ViewStyle,
    text: {
        flexShrink: 1,
        minWidth: 0,
    } satisfies ViewStyle,
    trailing: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: TRAILING_GAP,
        flexShrink: 0,
    } satisfies ViewStyle,
    title: createSpTextStyle({ size: 'xs', weight: 'medium', color: theme.colors.foreground }),
    description: createSpTextStyle({ size: '2xs', weight: 'regular', color: theme.colors['muted-foreground'] }),
    value: createSpTextStyle({ size: 'xs', weight: 'medium', color: resolveSpNumericColor(theme, value, 'foreground') }),
})
