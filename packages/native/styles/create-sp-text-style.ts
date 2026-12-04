import type { TextStyle } from 'react-native'
import { SHARPNING_NATIVE_TOKENS } from '../tokens'

export type SpTextSize = keyof typeof SHARPNING_NATIVE_TOKENS.fontSize

export type SpTextWeight = keyof typeof SHARPNING_NATIVE_TOKENS.fontWeight

type SpTextStyleOptions = {
    size: SpTextSize
    weight: SpTextWeight
    color: string
}

/**
 * Builds a text style from typography tokens. Every Sharpning text uses tabular numerals.
 */
export const createSpTextStyle = ({ size, weight, color }: SpTextStyleOptions) =>
    ({
        ...SHARPNING_NATIVE_TOKENS.fontSize[size],
        fontWeight: SHARPNING_NATIVE_TOKENS.fontWeight[weight],
        color,
        ...SHARPNING_NATIVE_TOKENS.tabularNumsStyle,
    }) satisfies TextStyle
