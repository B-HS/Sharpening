import { describe, expect, test } from 'bun:test'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import {
    buildRegistry,
    createRegistryIndex,
    createRegistryItems,
    parseCssTree,
    readRegistryBuildInput,
    REGISTRY_PACKAGE_DIRECTORY,
    resolvePublishedPeerDependencies,
    resolveWorkspaceRange,
    toInstallTarget,
    toPackageName,
    toRegistryDependency,
    toRegistryImportPath,
    type RegistryItem,
} from './build-registry'
import { isRecord } from './lib/is-record'
import { isStringArray, isStringRecord } from './lib/json-guards'
import { appendJsExtensions, fixDistImports, rewriteModuleSpecifiers } from './lib/module-specifiers'
import { hasUseClientDirective } from './lib/use-client-directive'

const COMPONENT_COUNT = 81
const ITEM_TYPES = ['registry:ui', 'registry:lib', 'registry:theme'] as const
const FILE_TYPES = ['registry:ui', 'registry:lib'] as const
const FRAMEWORK_PACKAGES = ['react', 'react-dom'] as const
const KEBAB_CASE_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const IMPORT_SPECIFIER_PATTERN = /^(?:(?:import|export)[^'"\n]*\sfrom|\}\s*from|import)\s*['"]([^'"]+)['"]/gm
const RELATIVE_SPECIFIER_IN_CONTENT = /(?:from|import)\s*['"]\.\.?\//
const SHADCN_PACKAGE_JSON_PATH = path.resolve(import.meta.dir, '..', 'packages', 'shadcn', 'package.json')
const SCROLLBAR_TOC_PACKAGE_JSON_PATH = path.resolve(import.meta.dir, '..', 'packages', 'scrollbar-toc', 'package.json')
const CSS_PACKAGE_NAME = '@sharpening/css'
const SCROLLBAR_TOC_PACKAGE_NAME = '@sharpening/scrollbar-toc'
const WORKSPACE_PROTOCOL = 'workspace:'
const REPOSITORY_URL_DECORATION_PATTERN = /^git\+|\.git$/g

const input = await readRegistryBuildInput()
const items = createRegistryItems(input)
const itemByName = new Map(items.map((item) => [item.name, item]))
const componentItems = items.filter((item) => item.type === 'registry:ui')

const scanSpecifiers = (source: string) => Array.from(source.matchAll(IMPORT_SPECIFIER_PATTERN), (match) => match[1] ?? '')

const sourceOf = (item: RegistryItem) => {
    const file = item.files[0]
    const source = file ? input.sources.get(file.path.replace(/^sharpening\//, '')) : undefined

    if (source === undefined) {
        throw new Error(`원본 소스 없음: ${item.name}`)
    }

    return source
}

const expectedItemName = (specifier: string) => {
    const segments = specifier.split('/')
    const base = segments.at(-1) ?? ''

    if (segments.includes('internal')) {
        return `internal-${base.replace(/\./g, '-')}`
    }

    if (segments.includes('lib')) {
        return `lib-${base}`
    }

    return base
}

describe('shadcn 레지스트리 빌드', () => {
    test('registry.json 의 81종 컴포넌트를 같은 이름의 registry:ui 아이템으로 모두 생성한다', () => {
        expect(componentItems).toHaveLength(COMPONENT_COUNT)
        expect(componentItems.map((item) => item.name)).toEqual(input.registry.items.map((item) => item.name))
        expect(itemByName.get('theme')?.type).toBe('registry:theme')
        expect(itemByName.get('lib-cn')?.type).toBe('registry:lib')
    })

    test('각 아이템의 dependencies 가 소스의 npm import 와 peerDependencies 범위로 정확히 일치한다', () => {
        items
            .filter((item) => item.type !== 'registry:theme')
            .forEach((item) => {
                const expected = Array.from(
                    new Set(
                        scanSpecifiers(sourceOf(item))
                            .filter((specifier) => !specifier.startsWith('.'))
                            .map(toPackageName)
                            .filter((packageName) => !FRAMEWORK_PACKAGES.some((framework) => framework === packageName)),
                    ),
                )
                    .sort()
                    .map((packageName) => `${packageName}@${input.peerDependencies[packageName]}`)

                expect({ name: item.name, dependencies: item.dependencies }).toEqual({ name: item.name, dependencies: expected })
            })
    })

    test('워크스페이스 패키지 의존은 workspace: 범위 대신 그 패키지 버전의 ^ 범위로 내보낸다', async () => {
        const scrollbarToc: unknown = JSON.parse(await readFile(SCROLLBAR_TOC_PACKAGE_JSON_PATH, 'utf8'))
        const version = isRecord(scrollbarToc) && typeof scrollbarToc.version === 'string' ? scrollbarToc.version : ''

        expect(version).not.toBe('')
        expect(itemByName.get('scrollbar-toc')?.dependencies).toEqual([`${SCROLLBAR_TOC_PACKAGE_NAME}@^${version}`])
        expect(items.filter((item) => JSON.stringify(item).includes(WORKSPACE_PROTOCOL)).map((item) => item.name)).toEqual([])
    })

    test('각 아이템의 registryDependencies 가 소스의 상대 import 와 정확히 일치하고 모두 생성된 아이템을 가리킨다', () => {
        items
            .filter((item) => item.type !== 'registry:theme')
            .forEach((item) => {
                const expected = Array.from(
                    new Set(
                        scanSpecifiers(sourceOf(item))
                            .filter((specifier) => specifier.startsWith('.'))
                            .map(expectedItemName),
                    ),
                )
                    .sort()
                    .map((name) => `@sharpening/${name}`)

                expect({ name: item.name, registryDependencies: item.registryDependencies }).toEqual({
                    name: item.name,
                    registryDependencies: expected,
                })
                item.registryDependencies.forEach((dependency) => expect(itemByName.has(dependency.replace('@sharpening/', ''))).toBe(true))
            })
    })

    test('internal 과 lib 내부 모듈이 누락 없이 아이템으로 포함되고 설치 콘텐츠에 상대 import 가 남지 않는다', () => {
        const supportFiles = Array.from(input.sources.keys()).filter((filePath) => !filePath.startsWith('components/'))
        const shippedPaths = new Set(items.flatMap((item) => item.files.map((file) => file.path.replace(/^sharpening\//, ''))))

        supportFiles.forEach((filePath) => expect(shippedPaths.has(filePath)).toBe(true))
        items.flatMap((item) => item.files).forEach((file) => expect(RELATIVE_SPECIFIER_IN_CONTENT.test(file.content)).toBe(false))

        const codeBlock = itemByName.get('code-block')?.files[0]?.content ?? ''
        expect(codeBlock).toContain("from '@/registry/sharpening/lib/sharpening/internal/code-highlight'")
        expect(codeBlock).toContain("from '@/registry/sharpening/lib/sharpening/cn'")
        expect(itemByName.get('markdown')?.files[0]?.content).toContain("from '@/registry/sharpening/ui/code-block'")
        expect(itemByName.get('internal-code-block-copy-client')?.files[0]?.content.startsWith("'use client'")).toBe(true)
    })

    test('모든 아이템이 registry-item 스키마 필수 필드와 파일 규칙을 충족한다', () => {
        items.forEach((item) => {
            expect(item.$schema).toBe('https://ui.shadcn.com/schema/registry-item.json')
            expect(item.name).toMatch(KEBAB_CASE_PATTERN)
            expect(ITEM_TYPES.some((type) => type === item.type)).toBe(true)
            item.files.forEach((file) => {
                expect(file.path.length).toBeGreaterThan(0)
                expect(file.content.length).toBeGreaterThan(0)
                expect(file.target).toMatch(/^@(ui|lib)\//)
                expect(FILE_TYPES.some((type) => type === file.type)).toBe(true)
            })
        })

        const index = createRegistryIndex(input.registry, items)
        expect(index.items).toHaveLength(items.length)
        index.items.forEach((entry) => entry.files.forEach((file) => expect('content' in file).toBe(false)))
    })

    test('테마 아이템은 @theme inline 을 cssVars.theme 으로, 토큰·베이스 레이어를 css 로 담고 패키지 상대 규칙은 제외한다', () => {
        const theme = itemByName.get('theme')
        const cssKeys = Object.keys(theme?.css ?? {})

        expect(theme?.cssVars?.theme['color-background']).toBe('var(--sp-background)')
        expect(theme?.cssVars?.theme['radius-md']).toBe('var(--sp-radius-control)')
        expect(cssKeys).toContain('@layer base')
        expect(cssKeys.some((key) => key.startsWith(':root'))).toBe(true)
        expect(cssKeys.some((key) => key.startsWith('@import') || key.startsWith('@source') || key === '@theme inline')).toBe(false)
    })
})

describe('레지스트리 빌드 순수 함수', () => {
    test('npm 패키지명은 deep import 와 scoped 패키지를 루트 이름으로 정규화한다', () => {
        expect(toPackageName('@scope/pkg/sub/path')).toBe('@scope/pkg')
        expect(toPackageName('react/jsx-runtime')).toBe('react')
        expect(toPackageName('radix-ui')).toBe('radix-ui')
    })

    test('레지스트리 의존 참조는 기본 네임스페이스, base URL 지정 시 아이템 JSON 경로가 된다', () => {
        expect(toRegistryDependency('components/button')).toBe('@sharpening/button')
        expect(toRegistryDependency('internal/code-block-copy.client')).toBe('@sharpening/internal-code-block-copy-client')
        expect(toRegistryDependency('lib/cn', 'https://example.com/r/')).toBe('https://example.com/r/lib-cn.json')
    })

    test('import 지정자 치환은 정적·재export·동적·타입 import 만 바꾸고 나머지 텍스트를 보존한다', () => {
        const source = [
            "import { a } from './a'",
            "export { b } from '../b'",
            "const c = import('./c')",
            "type D = import('./d').D",
            "const e = './e'",
        ].join('\n')
        const rewritten = rewriteModuleSpecifiers(source, 'x.ts', (specifier) => `${specifier}!`)

        expect(rewritten).toBe(
            [
                "import { a } from './a!'",
                "export { b } from '../b!'",
                "const c = import('./c!')",
                "type D = import('./d!').D",
                "const e = './e'",
            ].join('\n'),
        )
    })

    test('라이브러리 출력의 확장자 없는 상대 import 에 .js 를 붙이고 해석 불가 시 예외를 던진다', () => {
        const declaration = "import { A } from './a';\nexport type B = import(\"./b\").B;\nimport { C } from 'pkg';\nimport { D } from './d.js';\n"
        const fixed = appendJsExtensions(declaration, 'x.d.ts', () => true)

        expect(fixed).toContain("from './a.js'")
        expect(fixed).toContain('import("./b.js")')
        expect(fixed).toContain("from 'pkg'")
        expect(fixed).toContain("from './d.js'")
        expect(() => appendJsExtensions(declaration, 'x.d.ts', () => false)).toThrow()
    })

    test('CSS 파서는 따옴표 안의 구분자를 보존하고 반복 선택자를 병합한다', () => {
        const tree = parseCssTree(
            "a { content: '{;}'; font-family: 'A B', sans-serif }\na { color: red; }\n@layer base { * { @apply border-border; } }\n@custom-variant dark (&:is(.dark *));",
        )

        expect(tree).toEqual({
            a: { content: "'{;}'", 'font-family': "'A B', sans-serif", color: 'red' },
            '@layer base': { '*': { '@apply border-border': {} } },
            '@custom-variant dark (&:is(.dark *))': {},
        })
        expect(() => parseCssTree('a { color: red;')).toThrow()
    })

    test('패키지 디렉터리별로 레지스트리 import 경로와 설치 대상을 매핑하고 지원하지 않는 디렉터리는 예외를 던진다', () => {
        expect(toRegistryImportPath('components/button')).toBe('@/registry/sharpening/ui/button')
        expect(toRegistryImportPath('lib/cn')).toBe('@/registry/sharpening/lib/sharpening/cn')
        expect(toRegistryImportPath('internal/code-highlight')).toBe('@/registry/sharpening/lib/sharpening/internal/code-highlight')
        expect(toInstallTarget('components/button.tsx')).toBe('@ui/button.tsx')
        expect(toInstallTarget('lib/cn.ts')).toBe('@lib/sharpening/cn.ts')
        expect(toInstallTarget('internal/code-highlight.ts')).toBe('@lib/sharpening/internal/code-highlight.ts')
        expect(() => toRegistryImportPath('hooks/use-x')).toThrow()
        expect(() => toInstallTarget('hooks/use-x.ts')).toThrow()
    })

    test('workspace: 범위는 bun pm pack 처럼 게시 범위로 바꾸고 다른 범위는 그대로 둔다', () => {
        expect(resolveWorkspaceRange('workspace:*', '0.1.0')).toBe('0.1.0')
        expect(resolveWorkspaceRange('workspace:^', '0.1.0')).toBe('^0.1.0')
        expect(resolveWorkspaceRange('workspace:~', '0.1.0')).toBe('~0.1.0')
        expect(resolveWorkspaceRange('workspace:^1.2.0', '0.1.0')).toBe('^1.2.0')
        expect(resolveWorkspaceRange('^19.0.0', '0.1.0')).toBe('^19.0.0')
    })

    test('peer 의 workspace: 범위는 같은 이름 워크스페이스의 버전으로 풀고 없는 워크스페이스는 예외를 던진다', () => {
        const versions = new Map([[SCROLLBAR_TOC_PACKAGE_NAME, '0.2.0']])

        expect(resolvePublishedPeerDependencies({ [SCROLLBAR_TOC_PACKAGE_NAME]: 'workspace:^', react: '^19.0.0' }, versions)).toEqual({
            [SCROLLBAR_TOC_PACKAGE_NAME]: '^0.2.0',
            react: '^19.0.0',
        })
        expect(() => resolvePublishedPeerDependencies({ '@sharpening/missing': 'workspace:^' }, versions)).toThrow()
    })

    test('use client 디렉티브 판별은 첫 문장만 본다', () => {
        expect(hasUseClientDirective("'use client'\nimport a from 'a'")).toBe(true)
        expect(hasUseClientDirective('"use client";')).toBe(true)
        expect(hasUseClientDirective("import a from 'a'\n'use client'")).toBe(false)
    })
})

describe('레지스트리 빌드 파일 출력', () => {
    test('--out-dir 로 지정한 디렉터리의 기존 파일은 지우지 않고 아이템 JSON 만 쓴다', async () => {
        const outDir = await mkdtemp(path.join(tmpdir(), 'sp-registry-out-'))
        const keepPath = path.join(outDir, 'keep.txt')

        try {
            await writeFile(keepPath, 'keep', 'utf8')
            const built = await buildRegistry({ baseUrl: outDir, outDir })

            expect(await readFile(keepPath, 'utf8')).toBe('keep')
            expect(existsSync(path.join(outDir, 'registry.json'))).toBe(true)
            built.forEach((item) => expect(existsSync(path.join(outDir, `${item.name}.json`))).toBe(true))
        } finally {
            await rm(outDir, { recursive: true, force: true })
        }
    })

    test('dist 후처리는 .js 와 .d.ts 의 상대 import 에 .js 를 붙이고 다른 파일은 건드리지 않는다', async () => {
        const distDir = await mkdtemp(path.join(tmpdir(), 'sp-dist-imports-'))

        try {
            await mkdir(path.join(distDir, 'nested'), { recursive: true })
            await Promise.all([
                writeFile(path.join(distDir, 'a.js'), "export * from './nested/b'\nexport const lazy = () => import('./nested/b')\n", 'utf8'),
                writeFile(path.join(distDir, 'a.d.ts'), "export * from './nested/b';\nexport type B = import('./nested/b').B;\n", 'utf8'),
                writeFile(path.join(distDir, 'nested', 'b.js'), "import { c } from '../c.js'\nexport const b = c\n", 'utf8'),
                writeFile(path.join(distDir, 'c.js'), 'export const c = 1\n', 'utf8'),
                writeFile(path.join(distDir, 'note.json'), '{"from": "./x"}\n', 'utf8'),
            ])

            const processed = await fixDistImports(distDir)

            expect(processed.map((filePath) => path.relative(distDir, filePath)).sort()).toEqual([
                'a.d.ts',
                'a.js',
                'c.js',
                path.join('nested', 'b.js'),
            ])
            expect(await readFile(path.join(distDir, 'a.js'), 'utf8')).toBe(
                "export * from './nested/b.js'\nexport const lazy = () => import('./nested/b.js')\n",
            )
            expect(await readFile(path.join(distDir, 'a.d.ts'), 'utf8')).toBe(
                "export * from './nested/b.js';\nexport type B = import('./nested/b.js').B;\n",
            )
            expect(await readFile(path.join(distDir, 'nested', 'b.js'), 'utf8')).toBe("import { c } from '../c.js'\nexport const b = c\n")

            await writeFile(path.join(distDir, 'broken.js'), "export * from './missing'\n", 'utf8')
            await expect(fixDistImports(distDir)).rejects.toThrow()
        } finally {
            await rm(distDir, { recursive: true, force: true })
        }
    })
})

describe('@sharpening/shadcn package.json', () => {
    test('@sharpening/css 와 @sharpening/scrollbar-toc 는 dependencies 가 아니라 peerDependencies 와 워크스페이스 devDependencies 로만 둔다', async () => {
        const parsed: unknown = JSON.parse(await readFile(SHADCN_PACKAGE_JSON_PATH, 'utf8'))

        if (
            !isRecord(parsed) ||
            !isStringRecord(parsed.peerDependencies) ||
            !isStringRecord(parsed.devDependencies) ||
            !isStringRecord(parsed.scripts)
        ) {
            throw new Error('packages/shadcn/package.json 의 peerDependencies, devDependencies, scripts 형식이 올바르지 않습니다')
        }

        expect(parsed.dependencies).toBeUndefined()
        expect(parsed.peerDependencies[CSS_PACKAGE_NAME]).toBe('workspace:^')
        expect(parsed.devDependencies[CSS_PACKAGE_NAME]).toBe('workspace:*')
        expect(parsed.peerDependencies[SCROLLBAR_TOC_PACKAGE_NAME]).toBe('workspace:^')
        expect(parsed.devDependencies[SCROLLBAR_TOC_PACKAGE_NAME]).toBe('workspace:*')
        expect(parsed.peerDependenciesMeta).toBeUndefined()
        expect(parsed.scripts.prepack).toBe('bun run build')
    })
})

describe('게시 패키지에 실리는 레지스트리', () => {
    test('레지스트리 인덱스의 homepage 는 package.json repository 의 저장소 주소다', async () => {
        const manifest: unknown = JSON.parse(await readFile(SHADCN_PACKAGE_JSON_PATH, 'utf8'))
        const repositoryUrl =
            isRecord(manifest) && isRecord(manifest.repository) && typeof manifest.repository.url === 'string' ? manifest.repository.url : ''

        expect(repositoryUrl).not.toBe('')
        expect(input.registry.homepage).toBe(repositoryUrl.replace(REPOSITORY_URL_DECORATION_PATTERN, ''))
        expect(createRegistryIndex(input.registry, items).homepage).toBe(input.registry.homepage)
    })

    test('레지스트리 산출물 디렉터리는 package.json 의 files 에 들어 있어 tarball 에 실린다', async () => {
        const manifest: unknown = JSON.parse(await readFile(SHADCN_PACKAGE_JSON_PATH, 'utf8'))
        const files = isRecord(manifest) && isStringArray(manifest.files) ? manifest.files : []

        expect(files.filter((entry) => entry === REGISTRY_PACKAGE_DIRECTORY || REGISTRY_PACKAGE_DIRECTORY.startsWith(`${entry}/`))).not.toEqual([])
    })
})
