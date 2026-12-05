import { useContext } from 'react'
import { SpThemeContext } from './sp-theme-context'

/**
 * Returns the nearest Sharpening native theme. Falls back to Neutral Dark with micro radius outside a provider.
 */
export const useSpTheme = () => useContext(SpThemeContext)
