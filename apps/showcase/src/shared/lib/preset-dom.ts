import { DEFAULT_PRESET, PALETTE_MODES, PRESET_STORAGE_KEY, RADIUS_MODES, THEME_MODES, type SharpeningPreset } from '@shared/constants/preset'

const PRESET_CHANGE_EVENT = 'sharpening:preset-change'

const isOneOf = <T extends string>(allowed: readonly T[], candidate: unknown): candidate is T =>
    typeof candidate === 'string' && allowed.some((item) => item === candidate)

let cachedSnapshot: SharpeningPreset = DEFAULT_PRESET

export const readPresetSnapshot = (): SharpeningPreset => {
    if (typeof document === 'undefined') {
        return DEFAULT_PRESET
    }

    const { palette, theme, radius } = document.documentElement.dataset
    const resolvedPalette = isOneOf(PALETTE_MODES, palette) ? palette : DEFAULT_PRESET.palette
    const resolvedTheme = isOneOf(THEME_MODES, theme) ? theme : DEFAULT_PRESET.theme
    const resolvedRadius = isOneOf(RADIUS_MODES, radius) ? radius : DEFAULT_PRESET.radius

    if (cachedSnapshot.palette === resolvedPalette && cachedSnapshot.theme === resolvedTheme && cachedSnapshot.radius === resolvedRadius) {
        return cachedSnapshot
    }

    cachedSnapshot = {
        palette: resolvedPalette,
        theme: resolvedTheme,
        radius: resolvedRadius,
    }

    return cachedSnapshot
}

export const getServerPresetSnapshot = () => DEFAULT_PRESET

export const subscribePresetChange = (onStoreChange: () => void) => {
    if (typeof window === 'undefined') {
        return () => {}
    }

    window.addEventListener(PRESET_CHANGE_EVENT, onStoreChange)
    window.addEventListener('storage', onStoreChange)

    return () => {
        window.removeEventListener(PRESET_CHANGE_EVENT, onStoreChange)
        window.removeEventListener('storage', onStoreChange)
    }
}

export const applyPresetToDom = (preset: SharpeningPreset) => {
    if (typeof document === 'undefined') {
        return
    }

    const root = document.documentElement
    root.dataset.palette = preset.palette
    root.dataset.theme = preset.theme
    root.dataset.radius = preset.radius
    root.classList.toggle('dark', preset.theme === 'dark')
    root.classList.toggle('light', preset.theme === 'light')

    try {
        window.localStorage.setItem(PRESET_STORAGE_KEY, JSON.stringify(preset))
    } catch {
        window.dispatchEvent(new CustomEvent(PRESET_CHANGE_EVENT))
        return
    }

    window.dispatchEvent(new CustomEvent(PRESET_CHANGE_EVENT))
}

export const PRE_PAINT_PRESET_SCRIPT = `(() => {
    try {
        const raw = localStorage.getItem('${PRESET_STORAGE_KEY}');
        if (!raw) return;
        const parsed = JSON.parse(raw);
        const root = document.documentElement;
        if (parsed.palette === 'neutral' || parsed.palette === 'warm') root.dataset.palette = parsed.palette;
        if (parsed.theme === 'dark' || parsed.theme === 'light') {
            root.dataset.theme = parsed.theme;
            root.classList.toggle('dark', parsed.theme === 'dark');
            root.classList.toggle('light', parsed.theme === 'light');
        }
        if (parsed.radius === 'micro' || parsed.radius === 'sharp') root.dataset.radius = parsed.radius;
    } catch {}
})();`
