import { SHARPENING_NATIVE_TOKENS } from '../../tokens'
import type { SpTheme } from '../../theme/create-sp-theme'

export const TEST_HAIRLINE_WIDTH = 0.333

const ALLOWED_FONT_WEIGHTS: readonly unknown[] = Object.values(SHARPENING_NATIVE_TOKENS.fontWeight)
const BORDER_WIDTH_KEY = /^border(?:Top|Right|Bottom|Left|Start|End|Horizontal|Vertical)?Width$/
const RADIUS_KEY = /Radius$/
const COLOR_KEY = /[cC]olor$/
const SHADOW_KEY = /^(?:shadow\w*|boxShadow|elevation)$/
const TABULAR_NUMS = 'tabular-nums'
const TRANSPARENT = 'transparent'

type StyleRecord = Record<string, unknown>

const isStyleRecord = (value: unknown): value is StyleRecord => typeof value === 'object' && value !== null && !Array.isArray(value)

const collectStyleRecords = (value: unknown, path: string): { path: string; style: StyleRecord }[] => {
    if (!isStyleRecord(value)) {
        return []
    }
    const nested = Object.entries(value).flatMap(([key, child]) => collectStyleRecords(child, `${path}.${key}`))
    return [{ path, style: value }, ...nested]
}

type StyleAllowList = {
    tokenColors: ReadonlySet<unknown>
    allowedRadii: readonly unknown[]
}

const checkStyleRecord = (theme: SpTheme, { tokenColors, allowedRadii }: StyleAllowList, path: string, style: StyleRecord) => {
    const entryViolations = Object.entries(style).flatMap(([key, value]) => {
        if (value === undefined) {
            return []
        }
        if (BORDER_WIDTH_KEY.test(key) && value !== theme.hairlineWidth && value !== 0) {
            return [`${path}.${key} 선 두께 ${String(value)} 는 hairlineWidth 가 아니다`]
        }
        if (RADIUS_KEY.test(key) && !allowedRadii.includes(value)) {
            return [`${path}.${key} 반경 ${String(value)} 는 허용 반경이 아니다`]
        }
        if (key === 'fontWeight' && !ALLOWED_FONT_WEIGHTS.includes(value)) {
            return [`${path}.fontWeight ${String(value)} 는 400/500/600 이 아니다`]
        }
        if (COLOR_KEY.test(key) && !tokenColors.has(value)) {
            return [`${path}.${key} 색 ${String(value)} 는 토큰 색이 아니다`]
        }
        if (SHADOW_KEY.test(key) && value !== 0) {
            return [`${path}.${key} 그림자·elevation 이 있다`]
        }
        return []
    })

    const fontVariant = style.fontVariant
    const hasTabularNums = Array.isArray(fontVariant) && fontVariant.includes(TABULAR_NUMS)
    const textViolations = 'fontSize' in style && !hasTabularNums ? [`${path} 텍스트에 tabular-nums 가 없다`] : []

    return [...entryViolations, ...textViolations]
}

/**
 * Walks every nested style object of a builder result and lists Sharpening invariant violations.
 */
export const collectSpStyleViolations = (theme: SpTheme, styles: unknown, rootPath: string) => {
    const allowList = {
        tokenColors: new Set<unknown>([
            ...Object.entries(theme.colors)
                .filter(([key]) => key !== 'colorScheme')
                .map(([, color]) => color),
            TRANSPARENT,
        ]),
        allowedRadii: [theme.radius.structure, theme.radius.control],
    }

    return collectStyleRecords(styles, rootPath).flatMap(({ path, style }) => checkStyleRecord(theme, allowList, path, style))
}
