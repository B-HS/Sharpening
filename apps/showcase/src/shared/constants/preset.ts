export const PALETTE_MODES = ['neutral', 'warm'] as const
export type PaletteMode = (typeof PALETTE_MODES)[number]

export const THEME_MODES = ['dark', 'light'] as const
export type ThemeMode = (typeof THEME_MODES)[number]

export const RADIUS_MODES = ['micro', 'sharp'] as const
export type RadiusMode = (typeof RADIUS_MODES)[number]

export type SharpningPreset = {
    palette: PaletteMode
    theme: ThemeMode
    radius: RadiusMode
}

export const DEFAULT_PRESET: SharpningPreset = {
    palette: 'neutral',
    theme: 'dark',
    radius: 'micro',
}

export const PRESET_STORAGE_KEY = 'sharpning-preset'
