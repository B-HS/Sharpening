import type { TextStyle } from 'react-native'
import { SHARPENING_NATIVE_TOKENS } from '../tokens'

export type SpTextSize = keyof typeof SHARPENING_NATIVE_TOKENS.fontSize

export type SpTextWeight = keyof typeof SHARPENING_NATIVE_TOKENS.fontWeight

type SpTextStyleOptions = {
    size: SpTextSize
    weight: SpTextWeight
    color: string
}

/**
 * Builds a text style from typography tokens. Every Sharpening text uses tabular numerals.
 */
export const createSpTextStyle = ({ size, weight, color }: SpTextStyleOptions) =>
    ({
        ...SHARPENING_NATIVE_TOKENS.fontSize[size],
        fontWeight: SHARPENING_NATIVE_TOKENS.fontWeight[weight],
        color,
        ...SHARPENING_NATIVE_TOKENS.tabularNumsStyle,
    }) satisfies TextStyle
