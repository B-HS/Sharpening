import type { FC, ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import type { SharpeningNativeThemeKey } from '../tokens'
import { createSpTheme, DEFAULT_SP_RADIUS_MODE, DEFAULT_SP_THEME_KEY, type SpRadiusMode } from '../theme/create-sp-theme'
import { SpThemeContext } from '../theme/sp-theme-context'

export type SpThemeProviderProps = {
    themeKey?: SharpeningNativeThemeKey
    radiusMode?: SpRadiusMode
    children: ReactNode
}

/**
 * Provides the Sharpening native theme (palette x scheme via `themeKey`, `micro` or `sharp` control radius) to Sp primitives.
 */
export const SpThemeProvider: FC<SpThemeProviderProps> = ({ themeKey = DEFAULT_SP_THEME_KEY, radiusMode = DEFAULT_SP_RADIUS_MODE, children }) => (
    <SpThemeContext value={createSpTheme({ themeKey, radiusMode, hairlineWidth: StyleSheet.hairlineWidth })}>{children}</SpThemeContext>
)
