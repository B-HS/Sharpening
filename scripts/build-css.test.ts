import { describe, expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { assertBundle, buildCss, concatenateBundle, parseImports, readCssSources } from './build-css'
import { isRecord } from './lib/is-record'
import { isStringArray, isStringRecord } from './lib/json-guards'

const CSS_PACKAGE_DIR = path.resolve(import.meta.dir, '..', 'packages', 'css')
const LAYER_PATTERN = /@layer\s+[\w-]+(?:\s*,\s*[\w-]+)*\s*[{;]/g
const OKLCH_PATTERN = /oklch\([^)]*\)/g
const CUSTOM_PROPERTY_PATTERN = /--[\w-]+\s*:/g
const EXPECTED_ORDER = ['tokens.css', 'reset.css', 'layout.css', 'components.css']

const readPackageJson = async () => {
    const parsed: unknown = JSON.parse(await readFile(path.join(CSS_PACKAGE_DIR, 'package.json'), 'utf8'))

    if (!isRecord(parsed) || !isStringRecord(parsed.exports) || !isStringArray(parsed.files) || !isStringRecord(parsed.scripts)) {
        throw new Error('package.json 의 exports, files, scripts 형식이 올바르지 않습니다')
    }

    return {
        exports: parsed.exports,
        files: parsed.files,
        scripts: parsed.scripts,
        isPrivate: parsed.private,
        sideEffects: parsed.sideEffects,
    }
}

describe('@import 파싱 (parseImports)', () => {
    test('선언 순서대로 상대 경로 대상을 반환한다', () => {
        expect(parseImports('@import \'./a.css\';\n@import "./b.css";\n')).toEqual(['a.css', 'b.css'])
    })

    test('상대 경로가 아니거나 미디어 쿼리가 붙은 @import 는 예외를 던진다', () => {
        expect(() => parseImports("@import 'tailwindcss';")).toThrow()
        expect(() => parseImports("@import './a.css' layer(base);")).toThrow()
        expect(() => parseImports("@import './a.css' screen;")).toThrow()
    })
})

describe('번들 이어붙이기 (concatenateBundle)', () => {
    test('@import 대상을 선언 순서대로 인라인한다', () => {
        const bundle = concatenateBundle("@import './b.css';\n@import './a.css';", { 'a.css': '.a {}\n', 'b.css': '.b {}\n' })

        expect(bundle).toBe('.b {}\n\n.a {}\n')
    })

    test('대상 파일이 없거나 중첩 @import 가 남으면 예외를 던진다', () => {
        expect(() => concatenateBundle("@import './a.css';", {})).toThrow()
        expect(() => concatenateBundle("@import './a.css';", { 'a.css': "@import './c.css';\n.a {}" })).toThrow()
        expect(() => concatenateBundle('', {})).toThrow()
    })

    test('CSS 주석이 섞여 있으면 예외를 던진다', () => {
        expect(() => assertBundle('.a {} /* x */')).toThrow()
    })
})

describe('@sharpening/css 번들 산출물', () => {
    test('번들에 @import 가 없고 원본 4개 파일 내용이 순서대로 들어 있다', async () => {
        await buildCss()
        const bundle = await readFile(path.join(CSS_PACKAGE_DIR, 'dist', 'sharpening.css'), 'utf8')
        const { entry } = await readCssSources()

        expect(parseImports(entry)).toEqual(EXPECTED_ORDER)
        expect(bundle).not.toContain('@import')
        expect(bundle).not.toContain('/*')

        const originals = await Promise.all(EXPECTED_ORDER.map((name) => readFile(path.join(CSS_PACKAGE_DIR, name), 'utf8')))
        const positions = originals.map((content) => bundle.indexOf(content.trim()))

        expect(positions.every((position) => position >= 0)).toBe(true)
        expect(positions).toEqual([...positions].sort((a, b) => a - b))
        expect(bundle).toBe(`${originals.map((content) => content.trim()).join('\n\n')}\n`)
    })

    test('@layer, oklch 색, 커스텀 프로퍼티 선언이 원본과 동일한 순서로 보존된다', async () => {
        await buildCss()
        const bundle = await readFile(path.join(CSS_PACKAGE_DIR, 'dist', 'sharpening.css'), 'utf8')
        const originals = (await Promise.all(EXPECTED_ORDER.map((name) => readFile(path.join(CSS_PACKAGE_DIR, name), 'utf8')))).join('\n')

        const bundleLayers: string[] = bundle.match(LAYER_PATTERN) ?? []
        expect(bundleLayers).toEqual(originals.match(LAYER_PATTERN) ?? [])
        expect(bundleLayers.length).toBeGreaterThan(0)
        expect(bundleLayers.indexOf('@layer base {')).toBeLessThan(bundleLayers.indexOf('@layer components {'))

        expect(bundle.match(OKLCH_PATTERN)).toEqual(originals.match(OKLCH_PATTERN))
        expect((bundle.match(OKLCH_PATTERN) ?? []).length).toBeGreaterThan(0)
        expect(bundle.match(CUSTOM_PROPERTY_PATTERN)).toEqual(originals.match(CUSTOM_PROPERTY_PATTERN))
    })
})

describe('@sharpening/css package.json', () => {
    test('exports 의 모든 대상 파일이 존재하고 files 화이트리스트에 포함된다', async () => {
        await buildCss()
        const { exports, files } = await readPackageJson()
        const targets = new Set(Object.values(exports))

        expect(targets.size).toBeGreaterThan(0)

        targets.forEach((target) => {
            const relative = target.replace(/^\.\//, '')
            expect(existsSync(path.join(CSS_PACKAGE_DIR, relative))).toBe(true)

            if (relative === 'package.json') {
                return
            }

            expect(files).toContain(relative)
        })
    })

    test('기존 서브패스와 번들 서브패스가 모두 선언돼 있다', async () => {
        const { exports } = await readPackageJson()

        const legacy = [
            '.',
            './sharpening.css',
            './tokens',
            './tokens.css',
            './reset',
            './reset.css',
            './layout',
            './layout.css',
            './components',
            './components.css',
        ]
        legacy.forEach((subpath) => expect(exports[subpath]).toBeDefined())

        expect(exports['./bundle']).toBe('./dist/sharpening.css')
        expect(exports['./bundle.css']).toBe('./dist/sharpening.css')
        expect(exports['./dist/sharpening.css']).toBe('./dist/sharpening.css')
    })

    test('공개 게시 대상이고 sideEffects 가 유지되며 build 스크립트가 선언돼 있다', async () => {
        const { isPrivate, sideEffects, scripts } = await readPackageJson()

        expect(isPrivate).toBeUndefined()
        expect(sideEffects).toEqual(['*.css'])
        expect(scripts.build).toContain('build-css.ts')
        expect(scripts.prepack).toBe('bun run build')
    })
})
