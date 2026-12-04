import type { SpColorToken, SpTheme } from '../theme/create-sp-theme'

export type SpColorRef = SpColorToken | 'transparent'

export const resolveSpColor = (theme: SpTheme, ref: SpColorRef) => (ref === 'transparent' ? ref : theme.colors[ref])
