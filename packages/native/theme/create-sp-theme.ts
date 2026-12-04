import { SHARPNING_NATIVE_TOKENS, type SharpningNativeThemeKey } from '../tokens'

export const SP_THEME_KEYS = ['neutralDark', 'neutralLight', 'warmDark', 'warmLight'] as const satisfies readonly SharpningNativeThemeKey[]

export const SP_RADIUS_MODES = ['micro', 'sharp'] as const

export type SpRadiusMode = (typeof SP_RADIUS_MODES)[number]

export const DEFAULT_SP_THEME_KEY = 'neutralDark' satisfies SharpningNativeThemeKey

export const DEFAULT_SP_RADIUS_MODE = 'micro' satisfies SpRadiusMode

const CONTROL_RADIUS_BY_MODE = {
    micro: SHARPNING_NATIVE_TOKENS.radius.control,
    sharp: SHARPNING_NATIVE_TOKENS.radius.sharp,
} as const satisfies Record<SpRadiusMode, number>

export type SpThemeOptions = {
    themeKey: SharpningNativeThemeKey
    radiusMode: SpRadiusMode
    hairlineWidth: number
}

/**
 * Resolves a Sharpning native theme: token colors for the palette/scheme pair, structure radius 0,
 * control radius 2 (0 in sharp mode) and the platform hairline width used for every line.
 */
export const createSpTheme = ({ themeKey, radiusMode, hairlineWidth }: SpThemeOptions) => ({
    themeKey,
    radiusMode,
    hairlineWidth,
    colors: SHARPNING_NATIVE_TOKENS.themes[themeKey],
    radius: {
        structure: SHARPNING_NATIVE_TOKENS.radius.structure,
        control: CONTROL_RADIUS_BY_MODE[radiusMode],
    },
})

export type SpTheme = ReturnType<typeof createSpTheme>

export type SpColorToken = Exclude<keyof SpTheme['colors'], 'colorScheme'>
