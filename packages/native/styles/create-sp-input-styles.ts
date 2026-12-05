import type { TextStyle, ViewStyle } from 'react-native'
import { SHARPENING_NATIVE_TOKENS } from '../tokens'
import type { SpTheme } from '../theme/create-sp-theme'
import { createSpTextStyle } from './create-sp-text-style'
import { getSpTouchSlop } from './get-sp-touch-slop'
import { SP_DISABLED_OPACITY } from './sp-disabled-opacity'

const { dimensions, spacing } = SHARPENING_NATIVE_TOKENS

const INPUT_HEIGHT = dimensions['control-md']
const INPUT_TOUCH_SLOP = getSpTouchSlop(INPUT_HEIGHT)
const INPUT_PADDING_X = spacing.unit * 2.5

type SpInputStyleOptions = {
    isFocused: boolean
    isInvalid: boolean
    isDisabled: boolean
}

const getInputBorderToken = ({ isFocused, isInvalid }: Pick<SpInputStyleOptions, 'isFocused' | 'isInvalid'>) => {
    if (isInvalid) {
        return 'destructive'
    }
    if (isFocused) {
        return 'ring'
    }
    return 'input'
}

/**
 * Builds SpInput styles: 32pt control height inside a 44pt touch area that keeps a 32pt layout footprint,
 * hairline border that switches to ring on focus, control radius.
 */
export const createSpInputStyles = (theme: SpTheme, { isFocused, isInvalid, isDisabled }: SpInputStyleOptions) => ({
    touchArea: {
        marginVertical: -INPUT_TOUCH_SLOP,
        paddingVertical: INPUT_TOUCH_SLOP,
    } satisfies ViewStyle,
    placeholderColor: theme.colors['muted-foreground'],
    input: {
        ...createSpTextStyle({ size: 'xs', weight: 'regular', color: theme.colors.foreground }),
        height: INPUT_HEIGHT,
        paddingHorizontal: INPUT_PADDING_X,
        paddingVertical: 0,
        borderWidth: theme.hairlineWidth,
        borderColor: theme.colors[getInputBorderToken({ isFocused, isInvalid })],
        borderRadius: theme.radius.control,
        backgroundColor: 'transparent',
        opacity: isDisabled ? SP_DISABLED_OPACITY : 1,
    } satisfies TextStyle,
})
