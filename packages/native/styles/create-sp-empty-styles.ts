import type { TextStyle, ViewStyle } from 'react-native'
import { SHARPENING_NATIVE_TOKENS } from '../tokens'
import type { SpTheme } from '../theme/create-sp-theme'
import { createSpTextStyle } from './create-sp-text-style'

const { spacing } = SHARPENING_NATIVE_TOKENS

const EMPTY_MIN_HEIGHT = spacing.unit * 44
const EMPTY_PADDING = spacing.unit * 6
const EMPTY_GAP = spacing.unit * 2.5
const ICON_BOX_SIZE = spacing.unit * 14
const DESCRIPTION_MAX_WIDTH = spacing.unit * 80
const ACTION_OFFSET = spacing.unit

/**
 * Builds SpEmpty styles: centered card surface with an icon slot, semibold title, muted description and a single action.
 */
export const createSpEmptyStyles = (theme: SpTheme) => ({
    container: {
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: EMPTY_GAP,
        minHeight: EMPTY_MIN_HEIGHT,
        padding: EMPTY_PADDING,
        backgroundColor: theme.colors.card,
    } satisfies ViewStyle,
    icon: {
        width: ICON_BOX_SIZE,
        height: ICON_BOX_SIZE,
        alignItems: 'center',
        justifyContent: 'center',
    } satisfies ViewStyle,
    title: {
        ...createSpTextStyle({ size: 'sm', weight: 'semibold', color: theme.colors.foreground }),
        textAlign: 'center',
    } satisfies TextStyle,
    description: {
        ...createSpTextStyle({ size: 'xs', weight: 'regular', color: theme.colors['muted-foreground'] }),
        maxWidth: DESCRIPTION_MAX_WIDTH,
        textAlign: 'center',
    } satisfies TextStyle,
    action: {
        marginTop: ACTION_OFFSET,
    } satisfies ViewStyle,
})
