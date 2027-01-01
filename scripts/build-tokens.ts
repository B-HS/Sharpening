import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import prettier from 'prettier'
import { isRecord } from './lib/is-record'

type ColorEntry = {
    oklch: string
    hex: string
}

type PaletteTokens = Record<string, Record<string, ColorEntry>>

type SemanticTheme = {
    colorScheme: 'dark' | 'light'
} & Record<string, string>

type SemanticTokens = Record<'neutral-dark' | 'neutral-light' | 'warm-dark' | 'warm-light', SemanticTheme>

type TypographyTokens = {
    fontFamily: Record<string, string>
    fontSize: Record<string, { rem: string; px: number; lineHeight: number }>
    fontWeight: Record<string, number>
    letterSpacing: Record<string, string>
}

type DimensionEntry = {
    css: string
    px: number
}

type LayoutTokens = {
    radius: Record<string, DimensionEntry>
    spacing: Record<string, DimensionEntry>
    dimensions: Record<string, DimensionEntry>
    breakpoints: Record<string, DimensionEntry>
    zIndex: Record<string, number>
    motion: Record<string, string>
    shadow: Record<string, string>
}

type IosTextEntry = {
    size: number
    lineHeight: number
    relativeTo: string
    web: readonly string[]
}

type IosTokens = {
    radius: Record<string, number>
    space: Record<string, number>
    size: Record<string, number>
    text: Record<string, IosTextEntry>
    motion: Record<string, number>
    opacity: Record<string, number>
    limit: Record<string, number>
}

const CURRENT_FILE = fileURLToPath(import.meta.url)
const ROOT_DIR = path.resolve(path.dirname(CURRENT_FILE), '..')
const TOKENS_DIR = path.join(ROOT_DIR, 'tokens')
const INDENT = '    '
const SWIFT_TOKENS_PATH = path.join('ios', 'Sources', 'SharpeningUI', 'Tokens', 'SpTokens.generated.swift')
const HEX_COLOR_PATTERN = /^#([0-9a-f]{6})$/i
const RGBA_COLOR_PATTERN = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/

const readJsonRecord = async (filePath: string) => {
    const raw = await readFile(filePath, 'utf8')
    const parsed: unknown = JSON.parse(raw)

    if (!isRecord(parsed)) {
        throw new Error(`Invalid JSON object in ${filePath}`)
    }

    return parsed
}

/**
 * Resolves a dot-notated palette key (`group.token`) into its OKLCH and HEX values.
 */
export const resolvePaletteRef = (palette: PaletteTokens, ref: string): ColorEntry => {
    const [group, key] = ref.split('.')
    const entry = group && key ? palette[group]?.[key] : undefined

    if (!entry) {
        throw new Error(`Unknown palette reference: ${ref}`)
    }

    return entry
}

const renderDualColorVars = (theme: SemanticTheme, palette: PaletteTokens) => {
    const colorVars = Object.entries(theme)
        .filter(([key]) => key !== 'colorScheme')
        .flatMap(([key, value]) => {
            const resolved = resolvePaletteRef(palette, value)
            return [`${INDENT}--sp-${key}: ${resolved.oklch};`, `${INDENT}--${key}: var(--sp-${key});`]
        })

    return [`${INDENT}color-scheme: ${theme.colorScheme};`, ...colorVars].join('\n')
}

const buildCssTokens = (palette: PaletteTokens, semantic: SemanticTokens, typography: TypographyTokens, layout: LayoutTokens) => {
    const staticVars = [
        ...Object.entries(typography.fontFamily).map(([key, value]) => `${INDENT}--sp-font-${key}: ${value};`),
        ...Object.entries(typography.fontSize).flatMap(([key, value]) => [
            `${INDENT}--sp-text-${key}: ${value.rem};`,
            `${INDENT}--sp-leading-${key}: ${value.lineHeight};`,
        ]),
        ...Object.entries(typography.fontWeight).map(([key, value]) => `${INDENT}--sp-weight-${key}: ${value};`),
        ...Object.entries(typography.letterSpacing).map(([key, value]) => `${INDENT}--sp-tracking-${key}: ${value};`),
        `${INDENT}--sp-radius-structure: ${layout.radius.structure.css};`,
        `${INDENT}--sp-radius-control: ${layout.radius.control.css};`,
        `${INDENT}--sp-radius-thumb: ${layout.radius.thumb.css};`,
        `${INDENT}--sp-radius: var(--sp-radius-control);`,
        ...Object.entries(layout.spacing).map(([key, value]) => `${INDENT}--sp-space-${key}: ${value.css};`),
        ...Object.entries(layout.dimensions).map(([key, value]) => `${INDENT}--sp-dim-${key}: ${value.css};`),
        ...Object.entries(layout.zIndex).map(([key, value]) => `${INDENT}--sp-z-${key}: ${value};`),
        ...Object.entries(layout.motion).map(([key, value]) => `${INDENT}--sp-motion-${key}: ${value};`),
        ...Object.entries(layout.shadow).map(([key, value]) => `${INDENT}--sp-shadow-${key}: ${value};`),
    ]

    return [
        ':root {',
        staticVars.join('\n'),
        '}',
        '',
        ':root,',
        "[data-palette='neutral'][data-theme='dark'] {",
        renderDualColorVars(semantic['neutral-dark'], palette),
        '}',
        '',
        "[data-theme='light'],",
        '.light,',
        "[data-palette='neutral'][data-theme='light'] {",
        renderDualColorVars(semantic['neutral-light'], palette),
        '}',
        '',
        "[data-palette='warm'],",
        "[data-palette='warm'][data-theme='dark'] {",
        renderDualColorVars(semantic['warm-dark'], palette),
        '}',
        '',
        "[data-palette='warm'][data-theme='light'],",
        "[data-palette='warm'].light {",
        renderDualColorVars(semantic['warm-light'], palette),
        '}',
        '',
        "[data-radius='sharp'] {",
        `${INDENT}--sp-radius-structure: ${layout.radius.sharp.css};`,
        `${INDENT}--sp-radius-control: ${layout.radius.sharp.css};`,
        `${INDENT}--sp-radius-thumb: ${layout.radius.sharp.css};`,
        `${INDENT}--sp-radius: ${layout.radius.sharp.css};`,
        '}',
        '',
        "[data-radius='micro'] {",
        `${INDENT}--sp-radius-structure: ${layout.radius.structure.css};`,
        `${INDENT}--sp-radius-control: ${layout.radius.control.css};`,
        `${INDENT}--sp-radius-thumb: ${layout.radius.thumb.css};`,
        `${INDENT}--sp-radius: ${layout.radius.control.css};`,
        '}',
        '',
    ].join('\n')
}

const buildShadcnTheme = (semantic: SemanticTokens, typography: TypographyTokens, layout: LayoutTokens) => {
    const colorKeys = Object.keys(semantic['neutral-dark']).filter((key) => key !== 'colorScheme')

    const themeLines = [
        ...colorKeys.map((key) => `${INDENT}--color-${key}: var(--sp-${key});`),
        `${INDENT}--font-sans: var(--sp-font-sans);`,
        `${INDENT}--font-serif: var(--sp-font-serif);`,
        `${INDENT}--font-mono: var(--sp-font-mono);`,
        `${INDENT}--font-heading: var(--sp-font-sans);`,
        `${INDENT}--radius-xs: var(--sp-radius-thumb);`,
        `${INDENT}--radius-sm: var(--sp-radius-control);`,
        `${INDENT}--radius-md: var(--sp-radius-control);`,
        `${INDENT}--radius-lg: var(--sp-radius-structure);`,
        `${INDENT}--radius-xl: var(--sp-radius-structure);`,
        `${INDENT}--radius-2xl: var(--sp-radius-structure);`,
        `${INDENT}--radius-3xl: var(--sp-radius-structure);`,
        ...Object.keys(typography.fontSize).map((key) => `${INDENT}--text-${key}: var(--sp-text-${key});`),
        ...Object.keys(layout.shadow).map((key) => {
            const mappedKey = key === 'base' ? '--shadow' : `--shadow-${key}`
            return `${INDENT}${mappedKey}: var(--sp-shadow-${key});`
        }),
        `${INDENT}--ease-standard: var(--sp-motion-ease-standard);`,
        `${INDENT}--ease-exit: var(--sp-motion-ease-exit);`,
        `${INDENT}--animate-sp-fade-in: sp-fade-in var(--sp-motion-fade-duration) var(--sp-motion-ease-standard);`,
        `${INDENT}--animate-sp-fade-out: sp-fade-out var(--sp-motion-micro-duration) var(--sp-motion-ease-exit);`,
        `${INDENT}--animate-sp-overlay-in: sp-overlay-in var(--sp-motion-fade-duration) var(--sp-motion-ease-standard);`,
        `${INDENT}--animate-sp-overlay-out: sp-overlay-out var(--sp-motion-micro-duration) var(--sp-motion-ease-exit);`,
        `${INDENT}--animate-sp-sheet-in-right: sp-sheet-in-right var(--sp-motion-panel-duration) var(--sp-motion-ease-standard);`,
        `${INDENT}--animate-sp-sheet-out-right: sp-sheet-out-right var(--sp-motion-fade-duration) var(--sp-motion-ease-exit);`,
        `${INDENT}--animate-sp-sheet-in-left: sp-sheet-in-left var(--sp-motion-panel-duration) var(--sp-motion-ease-standard);`,
        `${INDENT}--animate-sp-sheet-out-left: sp-sheet-out-left var(--sp-motion-fade-duration) var(--sp-motion-ease-exit);`,
        `${INDENT}--animate-sp-sheet-in-top: sp-sheet-in-top var(--sp-motion-panel-duration) var(--sp-motion-ease-standard);`,
        `${INDENT}--animate-sp-sheet-out-top: sp-sheet-out-top var(--sp-motion-fade-duration) var(--sp-motion-ease-exit);`,
        `${INDENT}--animate-sp-sheet-in-bottom: sp-sheet-in-bottom var(--sp-motion-panel-duration) var(--sp-motion-ease-standard);`,
        `${INDENT}--animate-sp-sheet-out-bottom: sp-sheet-out-bottom var(--sp-motion-fade-duration) var(--sp-motion-ease-exit);`,
        `${INDENT}--animate-sp-accordion-down: sp-accordion-down var(--sp-motion-indicator-duration) var(--sp-motion-ease-standard);`,
        `${INDENT}--animate-sp-accordion-up: sp-accordion-up var(--sp-motion-micro-duration) var(--sp-motion-ease-exit);`,
        `${INDENT}--animate-sp-collapsible-down: sp-collapsible-down var(--sp-motion-indicator-duration) var(--sp-motion-ease-standard);`,
        `${INDENT}--animate-sp-collapsible-up: sp-collapsible-up var(--sp-motion-micro-duration) var(--sp-motion-ease-exit);`,
        ...Object.entries(layout.breakpoints).map(([key, value]) => `${INDENT}--breakpoint-${key}: ${value.css};`),
        `${INDENT}--spacing-rail: var(--sp-dim-sidebar-width);`,
        `${INDENT}--spacing-rail-icon: var(--sp-dim-sidebar-width-icon);`,
        `${INDENT}--spacing-bar-cell: var(--sp-dim-bar-cell-width);`,
        `${INDENT}--spacing-context-panel: var(--sp-dim-context-panel-width);`,
        `${INDENT}--spacing-header-mobile: var(--sp-dim-header-height-mobile);`,
        `${INDENT}--spacing-header: var(--sp-dim-header-height);`,
        `${INDENT}--spacing-sub-bar: var(--sp-dim-sub-bar-height);`,
        `${INDENT}--spacing-rail-chrome: var(--sp-dim-rail-chrome-height);`,
        `${INDENT}--spacing-nav-item: var(--sp-dim-nav-item-height);`,
    ]

    return [
        "@import '@sharpening/css/tokens.css';",
        '',
        "@source './components';",
        "@source './internal';",
        '',
        "@custom-variant dark (&:is(.dark *, [data-theme='dark'] *, :root:not([data-theme='light']):not(.light) *));",
        '',
        '@theme inline {',
        themeLines.join('\n'),
        '}',
        '',
        '@layer base {',
        `${INDENT}* {`,
        `${INDENT}${INDENT}@apply border-border outline-ring/50;`,
        `${INDENT}}`,
        `${INDENT}html,`,
        `${INDENT}body {`,
        `${INDENT}${INDENT}@apply bg-background text-foreground font-sans antialiased;`,
        `${INDENT}}`,
        `${INDENT}::selection {`,
        `${INDENT}${INDENT}background: var(--sp-selection);`,
        `${INDENT}}`,
        '}',
        '',
        '@keyframes sp-fade-in {',
        `${INDENT}from { opacity: 0; }`,
        `${INDENT}to { opacity: 1; }`,
        '}',
        '',
        '@keyframes sp-fade-out {',
        `${INDENT}from { opacity: 1; }`,
        `${INDENT}to { opacity: 0; }`,
        '}',
        '',
        '@keyframes sp-overlay-in {',
        `${INDENT}from { opacity: 0; transform: scale(0.985) translateY(-2px); }`,
        `${INDENT}to { opacity: 1; transform: scale(1) translateY(0); }`,
        '}',
        '',
        '@keyframes sp-overlay-out {',
        `${INDENT}from { opacity: 1; transform: scale(1) translateY(0); }`,
        `${INDENT}to { opacity: 0; transform: scale(0.985) translateY(-2px); }`,
        '}',
        '',
        '@keyframes sp-sheet-in-right {',
        `${INDENT}from { opacity: 0; transform: translateX(100%); }`,
        `${INDENT}to { opacity: 1; transform: translateX(0); }`,
        '}',
        '',
        '@keyframes sp-sheet-out-right {',
        `${INDENT}from { opacity: 1; transform: translateX(0); }`,
        `${INDENT}to { opacity: 0; transform: translateX(100%); }`,
        '}',
        '',
        '@keyframes sp-sheet-in-left {',
        `${INDENT}from { opacity: 0; transform: translateX(-100%); }`,
        `${INDENT}to { opacity: 1; transform: translateX(0); }`,
        '}',
        '',
        '@keyframes sp-sheet-out-left {',
        `${INDENT}from { opacity: 1; transform: translateX(0); }`,
        `${INDENT}to { opacity: 0; transform: translateX(-100%); }`,
        '}',
        '',
        '@keyframes sp-sheet-in-top {',
        `${INDENT}from { opacity: 0; transform: translateY(-100%); }`,
        `${INDENT}to { opacity: 1; transform: translateY(0); }`,
        '}',
        '',
        '@keyframes sp-sheet-out-top {',
        `${INDENT}from { opacity: 1; transform: translateY(0); }`,
        `${INDENT}to { opacity: 0; transform: translateY(-100%); }`,
        '}',
        '',
        '@keyframes sp-sheet-in-bottom {',
        `${INDENT}from { opacity: 0; transform: translateY(100%); }`,
        `${INDENT}to { opacity: 1; transform: translateY(0); }`,
        '}',
        '',
        '@keyframes sp-sheet-out-bottom {',
        `${INDENT}from { opacity: 1; transform: translateY(0); }`,
        `${INDENT}to { opacity: 0; transform: translateY(100%); }`,
        '}',
        '',
        '@keyframes sp-accordion-down {',
        `${INDENT}from { height: 0; opacity: 0; }`,
        `${INDENT}to { height: var(--radix-accordion-content-height); opacity: 1; }`,
        '}',
        '',
        '@keyframes sp-accordion-up {',
        `${INDENT}from { height: var(--radix-accordion-content-height); opacity: 1; }`,
        `${INDENT}to { height: 0; opacity: 0; }`,
        '}',
        '',
        '@keyframes sp-collapsible-down {',
        `${INDENT}from { height: 0; opacity: 0; }`,
        `${INDENT}to { height: var(--radix-collapsible-content-height); opacity: 1; }`,
        '}',
        '',
        '@keyframes sp-collapsible-up {',
        `${INDENT}from { height: var(--radix-collapsible-content-height); opacity: 1; }`,
        `${INDENT}to { height: 0; opacity: 0; }`,
        '}',
        '',
    ].join('\n')
}

const buildNativeTokens = (palette: PaletteTokens, semantic: SemanticTokens, typography: TypographyTokens, layout: LayoutTokens) => {
    const resolveThemeHex = (theme: SemanticTheme) =>
        Object.fromEntries(Object.entries(theme).map(([key, value]) => [key, key === 'colorScheme' ? value : resolvePaletteRef(palette, value).hex]))

    const nativeObject = {
        themes: {
            neutralDark: resolveThemeHex(semantic['neutral-dark']),
            neutralLight: resolveThemeHex(semantic['neutral-light']),
            warmDark: resolveThemeHex(semantic['warm-dark']),
            warmLight: resolveThemeHex(semantic['warm-light']),
        },
        radius: {
            structure: layout.radius.structure.px,
            control: layout.radius.control.px,
            thumb: layout.radius.thumb.px,
            sharp: layout.radius.sharp.px,
        },
        spacing: {
            unit: layout.spacing.unit.px,
            gutter: layout.spacing.gutter.px,
            inset: layout.spacing.inset.px,
            dialogInset: layout.spacing['dialog-inset'].px,
            listBottom: layout.spacing['list-bottom'].px,
        },
        dimensions: Object.fromEntries(Object.entries(layout.dimensions).map(([key, value]) => [key, value.px])),
        fontSize: Object.fromEntries(
            Object.entries(typography.fontSize).map(([key, value]) => [
                key,
                { fontSize: value.px, lineHeight: Math.round(value.px * value.lineHeight) },
            ]),
        ),
        fontWeight: {
            regular: String(typography.fontWeight.regular),
            medium: String(typography.fontWeight.medium),
            semibold: String(typography.fontWeight.semibold),
        },
        tabularNumsStyle: {
            fontVariant: ['tabular-nums'],
        },
        zIndex: layout.zIndex,
    }

    return [
        '/**',
        ' * Platform-neutral Sharpening design tokens for React Native and Expo.',
        ' * Generated automatically by scripts/build-tokens.ts.',
        ' */',
        `export const SHARPENING_NATIVE_TOKENS = ${JSON.stringify(nativeObject, null, 4)} as const`,
        '',
        'export type SharpeningNativeThemeKey = keyof typeof SHARPENING_NATIVE_TOKENS.themes',
        'export type SharpeningNativeTokens = typeof SHARPENING_NATIVE_TOKENS',
        '',
    ].join('\n')
}

const toSwiftName = (key: string) => key.replace(/-([a-z0-9])/g, (_, letter: string) => letter.toUpperCase())

/**
 * Turns a palette color (`#rrggbb` or `rgba(r, g, b, a)`) into the Swift initializer of `SpPaint`.
 */
export const toSwiftPaint = (color: string) => {
    const hexDigits = HEX_COLOR_PATTERN.exec(color)?.[1]
    if (hexDigits) {
        return `SpPaint(0x${hexDigits.toUpperCase()})`
    }

    const [, red, green, blue, alpha = '1'] = RGBA_COLOR_PATTERN.exec(color) ?? []
    if (!red || !green || !blue) {
        throw new Error(`Unsupported color for Swift: ${color}`)
    }

    const digits = [red, green, blue].map((channel) => Number(channel).toString(16).padStart(2, '0')).join('')
    return `SpPaint(0x${digits.toUpperCase()}, ${Number(alpha)})`
}

const renderSwiftConstants = (name: string, type: string, summary: string, values: Record<string, number>) => [
    `${INDENT}/// ${summary}`,
    `${INDENT}public enum ${name} {`,
    ...Object.entries(values).map(([key, value]) => `${INDENT}${INDENT}public static let ${toSwiftName(key)}: ${type} = ${value}`),
    `${INDENT}}`,
]

const renderSwiftSwitch = (name: string, type: string, entries: readonly (readonly [string, string])[]) => [
    `${INDENT}public var ${name}: ${type} {`,
    `${INDENT}${INDENT}switch self {`,
    ...entries.map(([key, value]) => `${INDENT}${INDENT}case .${key}: ${value}`),
    `${INDENT}${INDENT}}`,
    `${INDENT}}`,
]

const buildSwiftTokens = (palette: PaletteTokens, semantic: SemanticTokens, ios: IosTokens) => {
    const colorKeys = Object.keys(semantic['neutral-dark']).filter((key) => key !== 'colorScheme')
    const textEntries = Object.entries(ios.text)

    return [
        'import SwiftUI',
        '',
        '/// The colors of Sharpening by what they are for. Generated by scripts/build-tokens.ts.',
        'public enum SpColorToken: String, CaseIterable, Sendable {',
        ...colorKeys.map((key) => (key === toSwiftName(key) ? `${INDENT}case ${key}` : `${INDENT}case ${toSwiftName(key)} = "${key}"`)),
        '}',
        '',
        '/// The steps of letters on a phone. Generated by scripts/build-tokens.ts.',
        'public enum SpTextRole: String, CaseIterable, Sendable {',
        `${INDENT}case ${textEntries.map(([key]) => key).join(', ')}`,
        '',
        ...renderSwiftSwitch(
            'size',
            'CGFloat',
            textEntries.map(([key, value]) => [key, String(value.size)] as const),
        ),
        '',
        ...renderSwiftSwitch(
            'lineHeight',
            'CGFloat',
            textEntries.map(([key, value]) => [key, String(value.lineHeight)] as const),
        ),
        '',
        `${INDENT}/// The style of the system that it grows with.`,
        ...renderSwiftSwitch(
            'textStyle',
            'Font.TextStyle',
            textEntries.map(([key, value]) => [key, `.${value.relativeTo}`] as const),
        ),
        '}',
        '',
        '/// The measures of Sharpening on a phone, in points. Generated by scripts/build-tokens.ts.',
        'public enum SpMetric {',
        ...renderSwiftConstants('Radius', 'CGFloat', 'Corners.', ios.radius),
        '',
        ...renderSwiftConstants('Space', 'CGFloat', 'Distances.', ios.space),
        '',
        ...renderSwiftConstants('Size', 'CGFloat', 'Heights and widths.', ios.size),
        '',
        ...renderSwiftConstants('Motion', 'Double', 'Durations in seconds.', ios.motion),
        '',
        ...renderSwiftConstants('Opacity', 'Double', 'Shares of opacity.', ios.opacity),
        '',
        ...renderSwiftConstants('Limit', 'Int', 'How many there are at most.', ios.limit),
        '}',
        '',
        'enum SpThemeTable {',
        ...Object.entries(semantic).flatMap(([themeName, theme]) => [
            `${INDENT}static let ${toSwiftName(themeName)}: [SpColorToken: SpPaint] = [`,
            ...colorKeys.map((key) => `${INDENT}${INDENT}.${toSwiftName(key)}: ${toSwiftPaint(resolvePaletteRef(palette, theme[key] ?? '').hex)},`),
            `${INDENT}]`,
        ]),
        '}',
        '',
    ].join('\n')
}

const buildDocsTokenCatalog = (
    palette: PaletteTokens,
    semantic: SemanticTokens,
    typography: TypographyTokens,
    layout: LayoutTokens,
    ios: IosTokens,
) => {
    const resolvedThemes = Object.fromEntries(
        Object.entries(semantic).map(([themeName, theme]) => [
            themeName,
            Object.fromEntries(
                Object.entries(theme).map(([key, value]) => {
                    if (key === 'colorScheme') {
                        return [key, value]
                    }

                    const resolved = resolvePaletteRef(palette, value)
                    return [key, { ref: value, oklch: resolved.oklch, hex: resolved.hex }]
                }),
            ),
        ]),
    )

    return JSON.stringify(
        {
            system: 'sharpening',
            version: '0.1.0',
            defaultPreset: {
                palette: 'neutral',
                theme: 'dark',
                radius: 'micro',
            },
            invariants: {
                maxFontWeight: typography.fontWeight.semibold,
                surfaceShadow: layout.shadow.base,
                structureRadiusPx: layout.radius.structure.px,
                controlRadiusPx: layout.radius.control.px,
                numericFontVariant: 'tabular-nums',
            },
            themes: resolvedThemes,
            typography,
            layout,
            ios,
        },
        null,
        4,
    )
}

/**
 * Generates CSS, Tailwind v4, React Native, Swift, and machine-readable JSON token artifacts in memory.
 */
export const renderAllTokens = async () => {
    const [paletteRaw, semanticRaw, typographyRaw, layoutRaw, iosRaw] = await Promise.all([
        readJsonRecord(path.join(TOKENS_DIR, 'palette.json')),
        readJsonRecord(path.join(TOKENS_DIR, 'semantic.json')),
        readJsonRecord(path.join(TOKENS_DIR, 'typography.json')),
        readJsonRecord(path.join(TOKENS_DIR, 'layout.json')),
        readJsonRecord(path.join(TOKENS_DIR, 'ios.json')),
    ])

    const palette = paletteRaw as PaletteTokens
    const semantic = semanticRaw as SemanticTokens
    const typography = typographyRaw as TypographyTokens
    const layout = layoutRaw as LayoutTokens
    const ios = iosRaw as IosTokens

    const resolvedPrettier = (await prettier.resolveConfig(CURRENT_FILE)) ?? {}

    const [cssTokens, shadcnTheme, nativeTokens, docsCatalog] = await Promise.all([
        prettier.format(buildCssTokens(palette, semantic, typography, layout), { ...resolvedPrettier, parser: 'css' }),
        prettier.format(buildShadcnTheme(semantic, typography, layout), { ...resolvedPrettier, parser: 'css' }),
        prettier.format(buildNativeTokens(palette, semantic, typography, layout), { ...resolvedPrettier, parser: 'typescript' }),
        prettier.format(buildDocsTokenCatalog(palette, semantic, typography, layout, ios), { ...resolvedPrettier, parser: 'json' }),
    ])

    return {
        cssTokens,
        shadcnTheme,
        nativeTokens,
        docsCatalog,
        swiftTokens: buildSwiftTokens(palette, semantic, ios),
    }
}

/**
 * Builds and writes all token artifacts to disk.
 */
export const buildAllTokens = async () => {
    const outputs = await renderAllTokens()

    await Promise.all([
        mkdir(path.join(ROOT_DIR, 'packages', 'css'), { recursive: true }),
        mkdir(path.join(ROOT_DIR, 'packages', 'shadcn'), { recursive: true }),
        mkdir(path.join(ROOT_DIR, 'packages', 'native'), { recursive: true }),
        mkdir(path.join(ROOT_DIR, 'docs'), { recursive: true }),
        mkdir(path.dirname(path.join(ROOT_DIR, SWIFT_TOKENS_PATH)), { recursive: true }),
    ])

    await Promise.all([
        writeFile(path.join(ROOT_DIR, 'packages', 'css', 'tokens.css'), outputs.cssTokens, 'utf8'),
        writeFile(path.join(ROOT_DIR, 'packages', 'shadcn', 'theme.css'), outputs.shadcnTheme, 'utf8'),
        writeFile(path.join(ROOT_DIR, 'packages', 'native', 'tokens.ts'), outputs.nativeTokens, 'utf8'),
        writeFile(path.join(ROOT_DIR, 'docs', 'tokens.json'), outputs.docsCatalog, 'utf8'),
        writeFile(path.join(ROOT_DIR, SWIFT_TOKENS_PATH), outputs.swiftTokens, 'utf8'),
    ])

    return outputs
}

if (import.meta.main) {
    await buildAllTokens()
}
