import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { cp, mkdir, mkdtemp, readdir, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import ts from 'typescript'
import { collectFiles } from '../../../scripts/lib/collect-files'
import { isRecord } from '../../../scripts/lib/is-record'
import { isStringArray, isStringRecord } from '../../../scripts/lib/json-guards'
import { collectModuleSpecifiers, isRelativeSpecifier } from '../../../scripts/lib/module-specifiers'
import { compileScrollbarTocDist } from '../scripts/build-dist'

const PACKAGE_DIR = path.resolve(import.meta.dirname, '..')
const CORE_SOURCE_DIR = path.join(PACKAGE_DIR, 'src', 'core')
const BUILD_TIMEOUT_MS = 120_000
const PACKAGE_NAME = '@sharpening/scrollbar-toc'
const TARBALL_ROOT = 'package/'
const TARBALL_ROOT_FILES = ['package.json', 'LICENSE', 'README.md']
const DIST_PREFIX = './dist/'
const WILDCARD = '*'
const SOURCE_EXTENSION = '.ts'
const SERVER_IMPORT_SCRIPT = [
    `const { createScrollbarToc } = await import('${PACKAGE_NAME}/dom')`,
    `const { layoutTrack } = await import('${PACKAGE_NAME}/core/track-layout')`,
    `const { resolveScrollTarget } = await import('${PACKAGE_NAME}/core/scroll-target')`,
    `const { toHeadingSelector } = await import('${PACKAGE_NAME}/core/heading-levels')`,
    `const { resolveActiveHeading } = await import('${PACKAGE_NAME}/core/active-heading')`,
    'process.stdout.write(JSON.stringify({',
    '    hasDocument: typeof document !== "undefined",',
    '    createType: typeof createScrollbarToc,',
    '    items: layoutTrack({ documentTops: [900], documentHeight: 1800, viewportHeight: 900, scrollOffset: 0, buttonHeight: 16, trackInset: 0, minThumbLength: 0 }),',
    '    target: resolveScrollTarget({ documentTop: 1200.78, scrollOffset: 44, maxScrollY: 3000 }),',
    '    selector: toHeadingSelector([1, 3, 4, 5, 6]),',
    '    active: resolveActiveHeading({ candidates: [{ key: "a", scrollTarget: 10 }], scrollY: 10, maxScrollY: 100, pinned: null }).activeKey,',
    '}))',
].join('\n')

const isExportMap = (value: unknown): value is Record<string, string | Record<string, string>> =>
    isRecord(value) && Object.values(value).every((target) => typeof target === 'string' || isStringRecord(target))

const readPackageJson = async () => {
    const parsed: unknown = JSON.parse(await readFile(path.join(PACKAGE_DIR, 'package.json'), 'utf8'))

    if (!isRecord(parsed) || !isStringArray(parsed.files) || !isStringRecord(parsed.scripts) || !isExportMap(parsed.exports)) {
        throw new Error('package.json 의 files, scripts, exports 형식이 올바르지 않습니다')
    }

    return {
        isPrivate: parsed.private,
        version: parsed.version,
        license: parsed.license,
        type: parsed.type,
        sideEffects: parsed.sideEffects,
        files: parsed.files,
        scripts: parsed.scripts,
        exports: parsed.exports,
        dependencies: parsed.dependencies,
        peerDependencies: parsed.peerDependencies,
    }
}

const listCoreModuleNames = async () =>
    (await readdir(CORE_SOURCE_DIR))
        .filter((fileName) => fileName.endsWith(SOURCE_EXTENSION))
        .map((fileName) => fileName.slice(0, -SOURCE_EXTENSION.length))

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
    workDir = await mkdtemp(path.join(tmpdir(), 'sp-scrollbar-toc-build-'))
    distDir = path.join(workDir, 'dist')
    await compileScrollbarTocDist(distDir)
}, BUILD_TIMEOUT_MS)

afterAll(async () => {
    if (workDir) await rm(workDir, { recursive: true, force: true })
})

describe('@sharpening/scrollbar-toc package.json', () => {
    test('공개 게시 대상 ESM 패키지이고 다른 패키지와 같은 버전이며 부수 효과가 없다고 선언한다', async () => {
        const packageJson = await readPackageJson()
        const shadcnPackageJson: unknown = JSON.parse(await readFile(path.join(PACKAGE_DIR, '..', 'shadcn', 'package.json'), 'utf8'))

        expect(packageJson.isPrivate).toBeUndefined()
        expect(packageJson.type).toBe('module')
        expect(packageJson.sideEffects).toBe(false)
        expect(packageJson.version).toBe(isRecord(shadcnPackageJson) ? shadcnPackageJson.version : undefined)
    })

    test('원본 MIT 라이선스를 유지하고 files 는 dist 와 LICENSE 뿐이다', async () => {
        const packageJson = await readPackageJson()

        expect(packageJson.license).toBe('MIT')
        expect(packageJson.files).toEqual(['dist', 'LICENSE'])
        expect((await readFile(path.join(PACKAGE_DIR, 'LICENSE'), 'utf8')).startsWith('MIT License')).toBe(true)
    })

    test('런타임 의존성과 peer 의존성이 없다', async () => {
        const packageJson = await readPackageJson()

        expect(packageJson.dependencies).toBeUndefined()
        expect(packageJson.peerDependencies).toBeUndefined()
    })

    test('build 는 dist 를 비운 뒤 tsc 빌드와 import 확장자 보정을 하고 설치와 묶음 전에 build 를 실행한다', async () => {
        const packageJson = await readPackageJson()

        expect(packageJson.scripts).toEqual({ build: 'bun run scripts/build-dist.ts', prepack: 'bun run build', prepare: 'bun run build' })
    })

    test('배럴 진입점 없이 순수 계산 core 와 DOM 계층 dom 하위 경로만 내보낸다', async () => {
        const packageJson = await readPackageJson()

        expect(packageJson.exports).toEqual({
            './core/*': { types: './dist/core/*.d.ts', default: './dist/core/*.js' },
            './dom': { types: './dist/dom/create-scrollbar-toc.d.ts', default: './dist/dom/create-scrollbar-toc.js' },
            './package.json': './package.json',
        })
    })
})

describe('@sharpening/scrollbar-toc 소스 경계', () => {
    test('core 모듈은 DOM 타입 없이도 타입 검사를 통과해 브라우저 전역을 참조하지 않는다', async () => {
        const coreFiles = (await listCoreModuleNames()).map((moduleName) => path.join(CORE_SOURCE_DIR, `${moduleName}${SOURCE_EXTENSION}`))
        const program = ts.createProgram(coreFiles, {
            target: ts.ScriptTarget.ES2022,
            module: ts.ModuleKind.ESNext,
            moduleResolution: ts.ModuleResolutionKind.Bundler,
            lib: ['lib.es2022.d.ts'],
            types: [],
            strict: true,
            noEmit: true,
            skipLibCheck: true,
        })
        const diagnostics = ts.getPreEmitDiagnostics(program).map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'))

        expect(coreFiles.length).toBeGreaterThan(0)
        expect(diagnostics).toEqual([])
    })
})

describe('@sharpening/scrollbar-toc dist 빌드', () => {
    test('exports 의 모든 대상 파일(.js 와 .d.ts)이 core 모듈마다, dom 진입점마다 존재한다', async () => {
        const packageJson = await readPackageJson()
        const coreModuleNames = await listCoreModuleNames()
        const targets = Object.entries(packageJson.exports).flatMap(([subpath, target]) =>
            typeof target === 'string'
                ? []
                : Object.values(target).flatMap((pattern) =>
                      subpath.includes(WILDCARD) ? coreModuleNames.map((moduleName) => pattern.replace(WILDCARD, moduleName)) : [pattern],
                  ),
        )
        const missing = targets.filter((target) => !existsSync(path.join(distDir, target.replace(DIST_PREFIX, ''))))

        expect(coreModuleNames.length).toBeGreaterThan(0)
        expect(targets.length).toBe(coreModuleNames.length * 2 + 2)
        expect(missing).toEqual([])
    })

    test('dist 에는 core 와 dom 만 있고 테스트와 빌드 스크립트가 섞이지 않는다', async () => {
        const topLevel = new Set((await collectFiles(distDir)).map((filePath) => path.relative(distDir, filePath).split(path.sep)[0]))

        expect([...topLevel].sort()).toEqual(['core', 'dom'])
    })

    test('모든 상대 import 가 .js 확장자를 갖고 실존 파일로 해석되며 외부 import 가 없다', async () => {
        const outputFiles = (await collectFiles(distDir)).filter((filePath) => filePath.endsWith('.js') || filePath.endsWith('.d.ts'))
        const specifiers = (
            await Promise.all(
                outputFiles.map(async (filePath) =>
                    collectModuleSpecifiers(await readFile(filePath, 'utf8'), filePath).map(({ specifier }) => ({ filePath, specifier })),
                ),
            )
        ).flat()
        const violations = specifiers
            .filter(
                ({ filePath, specifier }) =>
                    !isRelativeSpecifier(specifier) || !specifier.endsWith('.js') || !existsSync(path.resolve(path.dirname(filePath), specifier)),
            )
            .map(({ filePath, specifier }) => `${path.relative(distDir, filePath)}: ${specifier}`)

        expect(specifiers.length).toBeGreaterThan(0)
        expect(violations).toEqual([])
    })
})

describe('@sharpening/scrollbar-toc tarball', () => {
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

        expect(tarballEntries).toContain(`${TARBALL_ROOT}dist/dom/create-scrollbar-toc.js`)
        expect(outsideDist.sort()).toEqual(TARBALL_ROOT_FILES.map((fileName) => `${TARBALL_ROOT}${fileName}`).sort())
    })

    test('DOM 이 없는 순수 Node 에서 dom 과 core 하위 경로를 import 해도 예외가 없고 core 계산이 동작한다', async () => {
        const nodePath = Bun.which('node')
        if (!nodePath) throw new Error('node 실행 파일을 찾지 못했습니다')
        const imported: unknown = JSON.parse(await runCommand([nodePath, '--input-type=module', '-e', SERVER_IMPORT_SCRIPT], consumerDir))

        expect(imported).toEqual({
            hasDocument: false,
            createType: 'function',
            items: [{ headingIndexes: [0], markerTop: 450, labelTop: 443 }],
            target: 1156,
            selector: 'h2',
            active: 'a',
        })
    })
})
