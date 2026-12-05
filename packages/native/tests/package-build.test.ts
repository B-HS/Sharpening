import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { cp, mkdir, mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { collectFiles } from '../../../scripts/lib/collect-files'
import { isRecord } from '../../../scripts/lib/is-record'
import { isStringArray, isStringRecord } from '../../../scripts/lib/json-guards'
import { collectModuleSpecifiers, isRelativeSpecifier } from '../../../scripts/lib/module-specifiers'
import { compileNativeDist } from '../scripts/build-dist'
import { SHARPENING_NATIVE_TOKENS } from '../tokens'

const PACKAGE_DIR = path.resolve(import.meta.dirname, '..')
const BUILD_TIMEOUT_MS = 120_000
const WILDCARD = '*'
const DIST_PREFIX = './dist/'
const PACKAGE_NAME = '@sharpening/native'
const TARBALL_ROOT = 'package/'
const TARBALL_ROOT_FILES = ['package.json', 'LICENSE', 'README.md']
const SOURCE_DIRECTORIES = { './components/*': ['components', '.tsx'], './theme/*': ['theme', '.ts'], './styles/*': ['styles', '.ts'] } as const
const NODE_TOKENS_IMPORT_SCRIPT = `const { SHARPENING_NATIVE_TOKENS } = await import('${PACKAGE_NAME}/tokens'); process.stdout.write(JSON.stringify(SHARPENING_NATIVE_TOKENS))`

const isExportTarget = (value: unknown) => typeof value === 'string' || isStringRecord(value)

const isExportMap = (value: unknown): value is Record<string, string | Record<string, string>> =>
    isRecord(value) && Object.values(value).every(isExportTarget)

const readPackageJson = async () => {
    const parsed: unknown = JSON.parse(await readFile(path.join(PACKAGE_DIR, 'package.json'), 'utf8'))

    if (
        !isRecord(parsed) ||
        !isStringArray(parsed.files) ||
        !isStringRecord(parsed.scripts) ||
        !isExportMap(parsed.exports) ||
        !isStringRecord(parsed.peerDependencies)
    ) {
        throw new Error('package.json 의 files, scripts, exports, peerDependencies 형식이 올바르지 않습니다')
    }

    return {
        isPrivate: parsed.private,
        type: parsed.type,
        sideEffects: parsed.sideEffects,
        files: parsed.files,
        scripts: parsed.scripts,
        exports: parsed.exports,
        peerDependencies: parsed.peerDependencies,
    }
}

const listModuleNames = async (directory: string, extension: string) =>
    (await readdir(path.join(PACKAGE_DIR, directory)))
        .filter((fileName) => fileName.endsWith(extension))
        .map((fileName) => fileName.slice(0, -extension.length))

const runCommand = async (command: string[], cwd: string) => {
    const child = Bun.spawn(command, { cwd, stdout: 'pipe', stderr: 'pipe' })
    const [exitCode, stdout, stderr] = await Promise.all([child.exited, new Response(child.stdout).text(), new Response(child.stderr).text()])

    if (exitCode !== 0) {
        throw new Error(`${command.join(' ')} 실패 (exit ${exitCode})\n${stdout}${stderr}`)
    }

    return stdout
}

let workDir = ''
let distDir = ''

beforeAll(async () => {
    workDir = await mkdtemp(path.join(tmpdir(), 'sp-native-build-'))
    distDir = path.join(workDir, 'dist')
    await compileNativeDist(distDir)
}, BUILD_TIMEOUT_MS)

afterAll(async () => {
    if (workDir) await rm(workDir, { recursive: true, force: true })
})

describe('@sharpening/native package.json', () => {
    test('공개 게시 대상이며 ESM이고 부수 효과가 없다고 선언한다', async () => {
        const packageJson = await readPackageJson()
        expect(packageJson.isPrivate).toBeUndefined()
        expect(packageJson.type).toBe('module')
        expect(packageJson.sideEffects).toBe(false)
    })

    test('react 와 react-native 는 peerDependencies 로만 요구한다', async () => {
        const packageJson = await readPackageJson()
        expect(Object.keys(packageJson.peerDependencies).sort()).toEqual(['react', 'react-native'])
    })

    test('files 는 dist 뿐이며 소스, tests, scripts 는 포함하지 않는다', async () => {
        const packageJson = await readPackageJson()
        expect(packageJson.files).toEqual(['dist'])
    })

    test('build 는 dist 를 비운 뒤 tsc 빌드와 import 확장자 보정을 실행하고 prepack 이 build 를 호출한다', async () => {
        const packageJson = await readPackageJson()
        expect(packageJson.scripts.build).toBe('bun run scripts/build-dist.ts')
        expect(packageJson.scripts.prepack).toBe('bun run build')
    })

    test('tokens 는 모든 조건에서 dist 빌드 산출물로 해석된다', async () => {
        const packageJson = await readPackageJson()
        expect(packageJson.exports['./tokens']).toEqual({ types: './dist/tokens.d.ts', default: './dist/tokens.js' })
    })

    test('배럴 진입점 없이 서브패스 export 만 둔다', async () => {
        const packageJson = await readPackageJson()
        expect(Object.keys(packageJson.exports).sort()).toEqual(['./components/*', './package.json', './styles/*', './theme/*', './tokens'])
        expect(Object.keys(packageJson.exports)).not.toContain('.')
    })
})

describe('@sharpening/native dist 빌드', () => {
    test('exports 의 모든 서브패스 대상 파일(.js 와 .d.ts)이 소스마다 존재한다', async () => {
        const packageJson = await readPackageJson()
        const missing: string[] = []
        for (const [subpath, [directory, extension]] of Object.entries(SOURCE_DIRECTORIES)) {
            const target = packageJson.exports[subpath]
            if (typeof target === 'string' || target === undefined) throw new Error(`${subpath} must be a condition map`)
            const moduleNames = await listModuleNames(directory, extension)
            expect(moduleNames.length).toBeGreaterThan(0)
            for (const [condition, pattern] of Object.entries(target)) {
                for (const moduleName of moduleNames) {
                    const relativePath = pattern.replace(DIST_PREFIX, '').replace(WILDCARD, moduleName)
                    if (!existsSync(path.join(distDir, relativePath))) missing.push(`${subpath} [${condition}] -> ${relativePath}`)
                }
            }
        }
        const tokensTarget = packageJson.exports['./tokens']
        const tokensPaths = typeof tokensTarget === 'string' ? [tokensTarget] : Object.values(tokensTarget ?? {})
        tokensPaths.forEach((target) => {
            if (!existsSync(path.join(distDir, target.replace(DIST_PREFIX, '')))) missing.push(`./tokens -> ${target}`)
        })
        expect(tokensPaths.length).toBeGreaterThan(0)
        expect(missing).toEqual([])
    })

    test('dist 에 테스트와 빌드 스크립트가 섞이지 않는다', async () => {
        const outputFiles = (await collectFiles(distDir)).map((filePath) => path.relative(distDir, filePath))
        const topLevel = new Set(outputFiles.map((filePath) => filePath.split(path.sep)[0]))
        expect([...topLevel].sort()).toEqual(['components', 'styles', 'theme', 'tokens.d.ts', 'tokens.js'])
    })

    test('모든 상대 import 가 .js 확장자를 갖고 실존 파일로 해석된다', async () => {
        const outputFiles = (await collectFiles(distDir)).filter((filePath) => filePath.endsWith('.js') || filePath.endsWith('.d.ts'))
        const violations: string[] = []
        for (const filePath of outputFiles) {
            const source = await readFile(filePath, 'utf8')
            for (const { specifier } of collectModuleSpecifiers(source, filePath)) {
                if (!isRelativeSpecifier(specifier)) continue
                const isResolvable = specifier.endsWith('.js') && existsSync(path.resolve(path.dirname(filePath), specifier))
                if (!isResolvable) violations.push(`${path.relative(distDir, filePath)}: ${specifier}`)
            }
        }
        expect(outputFiles.length).toBeGreaterThan(0)
        expect(violations).toEqual([])
    })

    test('컴포넌트 JS 는 react-jsx 런타임으로 컴파일되고 외부 의존은 react 계열뿐이다', async () => {
        const componentFiles = (await collectFiles(path.join(distDir, 'components'))).filter((filePath) => filePath.endsWith('.js'))
        const externals = new Set<string>()
        for (const filePath of componentFiles) {
            const source = await readFile(filePath, 'utf8')
            collectModuleSpecifiers(source, filePath)
                .filter(({ specifier }) => !isRelativeSpecifier(specifier))
                .forEach(({ specifier }) => externals.add(specifier))
        }
        expect([...externals].sort()).toEqual(['react', 'react-native', 'react/jsx-runtime'])
    })

    test('dist 의 tokens 모듈을 Bun 으로 import 하면 소스 토큰과 같다', async () => {
        const built: typeof import('../tokens') = await import(path.join(distDir, 'tokens.js'))
        expect(built.SHARPENING_NATIVE_TOKENS).toEqual(SHARPENING_NATIVE_TOKENS)
    })

    test('dist 의 테마와 스타일 빌더가 react-native 없이 동작한다', async () => {
        const { createSpTheme }: typeof import('../theme/create-sp-theme') = await import(path.join(distDir, 'theme', 'create-sp-theme.js'))
        const { createSpButtonStyles }: typeof import('../styles/create-sp-button-styles') = await import(
            path.join(distDir, 'styles', 'create-sp-button-styles.js')
        )
        const theme = createSpTheme({ themeKey: 'neutralDark', radiusMode: 'micro', hairlineWidth: 1 })
        const styles = createSpButtonStyles(theme, { variant: 'default', size: 'default', isDisabled: false })
        expect(styles.container.height).toBe(SHARPENING_NATIVE_TOKENS.dimensions['control-md'])
    })
})

describe('@sharpening/native tarball', () => {
    let tarballEntries: string[] = []
    let consumerDir = ''

    beforeAll(async () => {
        const packDir = path.join(workDir, 'pack')
        const tarballDir = path.join(workDir, 'tarball')
        consumerDir = path.join(workDir, 'consumer')
        const installDir = path.join(consumerDir, 'node_modules', ...PACKAGE_NAME.split('/'))

        await Promise.all([mkdir(packDir, { recursive: true }), mkdir(tarballDir, { recursive: true }), mkdir(installDir, { recursive: true })])
        await Promise.all([
            ...TARBALL_ROOT_FILES.map((fileName) => cp(path.join(PACKAGE_DIR, fileName), path.join(packDir, fileName))),
            cp(distDir, path.join(packDir, 'dist'), { recursive: true }),
        ])

        const tarballPath = (
            await runCommand([process.execPath, 'pm', 'pack', '--ignore-scripts', '--quiet', '--destination', tarballDir], packDir)
        ).trim()
        tarballEntries = (await runCommand(['tar', '-tzf', tarballPath], workDir)).split('\n').filter((entry) => entry !== '')
        await runCommand(['tar', '-xzf', tarballPath, '-C', installDir, '--strip-components', '1'], workDir)
    }, BUILD_TIMEOUT_MS)

    test('tarball 에는 package.json, LICENSE, README.md, dist 만 들어 있다', () => {
        const outsideDist = tarballEntries.filter((entry) => !entry.startsWith(`${TARBALL_ROOT}dist/`))
        expect(tarballEntries).toContain(`${TARBALL_ROOT}dist/tokens.js`)
        expect(outsideDist.sort()).toEqual(TARBALL_ROOT_FILES.map((fileName) => `${TARBALL_ROOT}${fileName}`).sort())
    })

    test('순수 Node 에서 react-native 조건 없이 @sharpening/native/tokens 를 import 하면 소스 토큰과 같다', async () => {
        const nodePath = Bun.which('node')
        if (!nodePath) throw new Error('node 실행 파일을 찾지 못했습니다')
        const stdout = await runCommand([nodePath, '--input-type=module', '-e', NODE_TOKENS_IMPORT_SCRIPT], consumerDir)
        const imported: unknown = JSON.parse(stdout)
        expect(imported).toEqual(JSON.parse(JSON.stringify(SHARPENING_NATIVE_TOKENS)))
    })
})
