import type { SpColorToken, SpTheme } from '../theme/create-sp-theme'

/**
 * Returns the muted foreground token when a displayed numeric value is zero, otherwise the given token color.
 */
export const resolveSpNumericColor = (theme: SpTheme, value: string | number | undefined, token: SpColorToken) =>
    value === 0 || value === '0' ? theme.colors['muted-foreground'] : theme.colors[token]
