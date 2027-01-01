export type ChartTone =
    'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | 'chart-5' | 'signal' | 'success' | 'warning' | 'destructive' | 'foreground' | 'muted'

/** Colors for SVG shapes, which cannot use background classes. */
export const TONE_COLOR: Record<ChartTone, string> = {
    'chart-1': 'var(--sp-chart-1)',
    'chart-2': 'var(--sp-chart-2)',
    'chart-3': 'var(--sp-chart-3)',
    'chart-4': 'var(--sp-chart-4)',
    'chart-5': 'var(--sp-chart-5)',
    signal: 'var(--sp-signal)',
    success: 'var(--sp-success)',
    warning: 'var(--sp-warning)',
    destructive: 'var(--sp-destructive)',
    foreground: 'var(--sp-foreground)',
    muted: 'var(--sp-muted-foreground)',
}

const SERIES_TONES: readonly ChartTone[] = ['chart-2', 'chart-3', 'chart-4', 'chart-5', 'chart-1', 'signal', 'foreground', 'muted']

/** The tone of a series that has none of its own. */
export const seriesToneAt = (index: number): ChartTone => SERIES_TONES[index % SERIES_TONES.length] ?? 'chart-1'
