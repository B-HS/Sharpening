import { SHARPENING_NATIVE_TOKENS, type SharpeningNativeThemeKey } from '../tokens'

export const SP_THEME_KEYS = ['neutralDark', 'neutralLight', 'warmDark', 'warmLight'] as const satisfies readonly SharpeningNativeThemeKey[]

export const SP_RADIUS_MODES = ['micro', 'sharp'] as const

export type SpRadiusMode = (typeof SP_RADIUS_MODES)[number]

export const DEFAULT_SP_THEME_KEY = 'neutralDark' satisfies SharpeningNativeThemeKey

export const DEFAULT_SP_RADIUS_MODE = 'micro' satisfies SpRadiusMode

const CONTROL_RADIUS_BY_MODE = {
    micro: SHARPENING_NATIVE_TOKENS.radius.control,
    sharp: SHARPENING_NATIVE_TOKENS.radius.sharp,
} as const satisfies Record<SpRadiusMode, number>

export type SpThemeOptions = {
    themeKey: SharpeningNativeThemeKey
    radiusMode: SpRadiusMode
    hairlineWidth: number
}

/**
 * Resolves a Sharpening native theme: token colors for the palette/scheme pair, structure radius 0,
 * control radius 2 (0 in sharp mode) and the platform hairline width used for every line.
 */
export const createSpTheme = ({ themeKey, radiusMode, hairlineWidth }: SpThemeOptions) => ({
    themeKey,
    radiusMode,
    hairlineWidth,
    colors: SHARPENING_NATIVE_TOKENS.themes[themeKey],
    radius: {
        structure: SHARPENING_NATIVE_TOKENS.radius.structure,
        control: CONTROL_RADIUS_BY_MODE[radiusMode],
    },
})

export type SpTheme = ReturnType<typeof createSpTheme>

export type SpColorToken = Exclude<keyof SpTheme['colors'], 'colorScheme'>
