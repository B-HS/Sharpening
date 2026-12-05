import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const ROOT_DIR = path.resolve(import.meta.dir, '..')
const CSS_PACKAGE_DIR = path.join(ROOT_DIR, 'packages', 'css')
const ENTRY_FILE = 'sharpening.css'
const DIST_DIR = 'dist'
const IMPORT_LINE_PATTERN = /^@import\s+(?:url\(\s*)?(['"])([^'"]+)\1\s*\)?\s*;[ \t]*$/gm
const ANY_IMPORT_PATTERN = /@import\b/

type CssSources = Record<string, string>

/**
 * Extracts the relative `@import` targets of a CSS entry file in declaration order.
 * Throws when an `@import` carries a media query, layer clause, or a non-relative specifier.
 */
export const parseImports = (entry: string) => {
    const imports = [...entry.matchAll(IMPORT_LINE_PATTERN)].map((match) => match[2] ?? '')
    const remainder = entry.replace(IMPORT_LINE_PATTERN, '')

    if (ANY_IMPORT_PATTERN.test(remainder)) {
        throw new Error('지원하지 않는 @import 형식입니다: 따옴표 문자열 + 세미콜론 한 줄 형식만 허용합니다')
    }

    const invalid = imports.find((specifier) => !specifier.startsWith('./') || !specifier.endsWith('.css'))

    if (invalid) {
        throw new Error(`상대 경로 .css 가 아닌 @import 입니다: ${invalid}`)
    }

    return imports.map((specifier) => specifier.slice(2))
}

/**
 * Inlines the `@import` targets of the entry file in declaration order into a single stylesheet.
 */
export const concatenateBundle = (entry: string, sources: CssSources) => {
    const order = parseImports(entry)

    if (order.length === 0) {
        throw new Error('번들할 @import 가 없습니다')
    }

    const parts = order.map((name) => {
        const content = sources[name]

        if (content === undefined) {
            throw new Error(`@import 대상 파일을 읽지 못했습니다: ${name}`)
        }

        return content.trim()
    })

    const bundle = `${parts.join('\n\n')}\n`
    assertBundle(bundle)

    return bundle
}

/**
 * Throws when a bundle still contains `@import` or CSS comments, which the design system forbids.
 */
export const assertBundle = (bundle: string) => {
    if (ANY_IMPORT_PATTERN.test(bundle)) {
        throw new Error('번들에 @import 가 남아 있습니다 (중첩 @import 는 지원하지 않습니다)')
    }

    if (bundle.includes('/*')) {
        throw new Error('번들에 CSS 주석(/*)이 포함돼 있습니다')
    }
}

export const readCssSources = async (packageDir = CSS_PACKAGE_DIR) => {
    const entry = await readFile(path.join(packageDir, ENTRY_FILE), 'utf8')
    const names = parseImports(entry)
    const contents = await Promise.all(names.map((name) => readFile(path.join(packageDir, name), 'utf8')))

    return { entry, sources: Object.fromEntries(names.map((name, index) => [name, contents[index] ?? ''])) satisfies CssSources }
}

export const buildCss = async (packageDir = CSS_PACKAGE_DIR) => {
    const { entry, sources } = await readCssSources(packageDir)
    const bundle = concatenateBundle(entry, sources)
    const outDir = path.join(packageDir, DIST_DIR)
    const outFile = path.join(outDir, ENTRY_FILE)

    await mkdir(outDir, { recursive: true })
    await writeFile(outFile, bundle, 'utf8')

    return { outFile, bytes: Buffer.byteLength(bundle) }
}

if (import.meta.main) {
    const { outFile, bytes } = await buildCss()
    console.log(`@sharpening/css 번들 생성: ${path.relative(ROOT_DIR, outFile)} (${bytes} bytes)`)
}
