import { createContext } from 'react'
import { StyleSheet } from 'react-native'
import { createSpTheme, DEFAULT_SP_RADIUS_MODE, DEFAULT_SP_THEME_KEY } from './create-sp-theme'

export const SpThemeContext = createContext(
    createSpTheme({ themeKey: DEFAULT_SP_THEME_KEY, radiusMode: DEFAULT_SP_RADIUS_MODE, hairlineWidth: StyleSheet.hairlineWidth }),
)
