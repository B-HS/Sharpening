import type { ViewStyle } from 'react-native'
import { SHARPENING_NATIVE_TOKENS } from '../tokens'
import type { SpTheme } from '../theme/create-sp-theme'
import { createSpTextStyle } from './create-sp-text-style'

const { spacing } = SHARPENING_NATIVE_TOKENS

const HEADER_GAP = spacing.unit * 2
const HEADER_TEXT_GAP = spacing.unit
const ACTION_GAP = spacing.unit
const FOOTER_GAP = spacing.unit * 2

type SpCardStyleOptions = {
    hasHeader: boolean
    hasContent: boolean
}

/**
 * Builds SpCard styles: structure radius 0, outer padding 0, region padding and single-owner hairline dividers.
 */
export const createSpCardStyles = (theme: SpTheme, { hasHeader, hasContent }: SpCardStyleOptions) => ({
    container: {
        flexDirection: 'column',
        padding: 0,
        overflow: 'hidden',
        borderWidth: theme.hairlineWidth,
        borderColor: theme.colors.border,
        borderRadius: theme.radius.structure,
        backgroundColor: theme.colors.card,
    } satisfies ViewStyle,
    header: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: HEADER_GAP,
        padding: spacing.inset,
        borderBottomWidth: hasContent ? theme.hairlineWidth : 0,
        borderBottomColor: theme.colors.border,
    } satisfies ViewStyle,
    headerText: {
        flex: 1,
        gap: HEADER_TEXT_GAP,
    } satisfies ViewStyle,
    action: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: ACTION_GAP,
    } satisfies ViewStyle,
    title: createSpTextStyle({ size: 'sm', weight: 'semibold', color: theme.colors['card-foreground'] }),
    description: createSpTextStyle({ size: 'xs', weight: 'regular', color: theme.colors['muted-foreground'] }),
    content: {
        padding: spacing.inset,
    } satisfies ViewStyle,
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: FOOTER_GAP,
        padding: spacing.inset,
        borderTopWidth: hasHeader || hasContent ? theme.hairlineWidth : 0,
        borderTopColor: theme.colors.border,
        backgroundColor: theme.colors.muted,
    } satisfies ViewStyle,
})
