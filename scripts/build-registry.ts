import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { parseArgs } from 'node:util'
import { collectFiles } from './lib/collect-files'
import { isRecord } from './lib/is-record'
import { collectModuleSpecifiers, fixDistImports, isRelativeSpecifier, rewriteModuleSpecifiers } from './lib/module-specifiers'
import { toPosixPath } from './lib/to-posix-path'
import { hasUseClientDirective } from './lib/use-client-directive'
import { readManifestIdentity } from './release'

type SourceRegistryItem = {
    name: string
    type: 'registry:ui'
    files: readonly string[]
}

type SourceRegistry = {
    name: string
    homepage: string
    items: readonly SourceRegistryItem[]
}

type RegistryFileType = 'registry:ui' | 'registry:lib'

type RegistryItemFile = {
    path: string
    type: RegistryFileType
    target: string
    content: string
}

/**
 * Nested CSS definition accepted by the `css` field of a shadcn registry item.
 */
export type CssTree = { [key: string]: string | CssTree }

/**
 * A shadcn `registry-item.json` document produced by the registry build.
 */
export type RegistryItem = {
    $schema: string
    name: string
    type: 'registry:ui' | 'registry:lib' | 'registry:theme'
    title: string
    description: string
    dependencies: readonly string[]
    registryDependencies: readonly string[]
    files: readonly RegistryItemFile[]
    cssVars?: { theme: Readonly<Record<string, string>> }
    css?: CssTree
    docs?: string
}

/**
 * Inputs required to build registry items without touching the file system.
 */
export type RegistryBuildInput = {
    registry: SourceRegistry
    sources: ReadonlyMap<string, string>
    peerDependencies: Readonly<Record<string, string>>
    tokensCss: string
    themeCss: string
}

/**
 * Output options of the registry build.
 */
export type RegistryBuildOptions = {
    baseUrl?: string
}

/**
 * Directory of the registry JSON inside the published `@sharpening/shadcn` package.
 * An npm CDN serves an item at `<package>@<version>/dist/r/<item>.json`, so renaming it breaks every consumer `registries` URL.
 */
export const REGISTRY_PACKAGE_DIRECTORY = 'dist/r'

const ROOT_DIR = path.resolve(import.meta.dir, '..')
const PACKAGES_DIR = path.join(ROOT_DIR, 'packages')
const PACKAGE_DIR = path.join(PACKAGES_DIR, 'shadcn')
const DIST_DIR = path.join(PACKAGE_DIR, 'dist')
const REGISTRY_OUTPUT_DIR = path.join(PACKAGE_DIR, REGISTRY_PACKAGE_DIRECTORY)
const TOKENS_CSS_PATH = path.join(ROOT_DIR, 'packages', 'css', 'tokens.css')
const COMPONENT_DIRECTORY = 'components'
const SOURCE_DIRECTORIES = [COMPONENT_DIRECTORY, 'internal', 'lib'] as const
const SOURCE_EXTENSIONS = ['.tsx', '.ts'] as const
const JSON_INDENT = 4

const REGISTRY_SCHEMA_URL = 'https://ui.shadcn.com/schema/registry.json'
const REGISTRY_ITEM_SCHEMA_URL = 'https://ui.shadcn.com/schema/registry-item.json'
const REGISTRY_NAMESPACE = '@sharpening'
const REGISTRY_STYLE = 'sharpening'
const REGISTRY_IMPORT_PREFIX = `@/registry/${REGISTRY_STYLE}`
const LIB_TARGET_DIRECTORY = 'sharpening'
const SOURCE_DIRECTORY_TARGETS = {
    [COMPONENT_DIRECTORY]: { importPrefix: `${REGISTRY_IMPORT_PREFIX}/ui`, installPrefix: '@ui' },
    internal: {
        importPrefix: `${REGISTRY_IMPORT_PREFIX}/lib/${LIB_TARGET_DIRECTORY}/internal`,
        installPrefix: `@lib/${LIB_TARGET_DIRECTORY}/internal`,
    },
    lib: { importPrefix: `${REGISTRY_IMPORT_PREFIX}/lib/${LIB_TARGET_DIRECTORY}`, installPrefix: `@lib/${LIB_TARGET_DIRECTORY}` },
} as const satisfies Record<(typeof SOURCE_DIRECTORIES)[number], { importPrefix: string; installPrefix: string }>
const THEME_ITEM_NAME = 'theme'
const FRAMEWORK_PACKAGES = new Set(['react', 'react-dom'])
const THEME_INLINE_AT_RULE = '@theme inline'
const THEME_EXCLUDED_AT_RULES = ['@import', '@source'] as const
const WORKSPACE_PROTOCOL = 'workspace:'
const WORKSPACE_VERSION_PREFIXES = { '*': '', '^': '^', '~': '~' } as const

const unique = (values: readonly string[]) => Array.from(new Set(values)).sort()

/**
 * Resolves an npm import specifier (including deep imports) to its package name.
 */
export const toPackageName = (specifier: string) => {
    const segments = specifier.split('/')

    if (specifier.startsWith('@')) {
        return segments.slice(0, 2).join('/')
    }

    return segments[0] ?? specifier
}

/**
 * Resolves a relative specifier into a package-relative module id such as `components/button` or `lib/cn`.
 */
export const resolveModuleId = (fromFile: string, specifier: string) => path.posix.normalize(path.posix.join(path.posix.dirname(fromFile), specifier))

const stripSourceExtension = (filePath: string) => filePath.replace(/\.tsx?$/, '')

const splitModuleId = (moduleId: string) => {
    const [directory, ...rest] = moduleId.split('/')
    return { directory: directory ?? '', rest: rest.join('/') }
}

const isSourceDirectory = (directory: string): directory is (typeof SOURCE_DIRECTORIES)[number] =>
    SOURCE_DIRECTORIES.some((name) => name === directory)

const isComponentModule = (moduleId: string) => splitModuleId(moduleId).directory === COMPONENT_DIRECTORY

const resolveDirectoryTarget = (moduleId: string) => {
    const { directory, rest } = splitModuleId(moduleId)

    if (!isSourceDirectory(directory)) {
        throw new Error(`Unsupported package module: ${moduleId}`)
    }

    return { ...SOURCE_DIRECTORY_TARGETS[directory], rest }
}

/**
 * Maps a package-relative module id to the `@/registry/<style>/...` import form that the shadcn CLI rewrites to the consumer aliases.
 */
export const toRegistryImportPath = (moduleId: string) => {
    const { importPrefix, rest } = resolveDirectoryTarget(moduleId)
    return `${importPrefix}/${rest}`
}

/**
 * Maps a package source file to the shadcn install target placeholder (`@ui/`, `@lib/`).
 */
export const toInstallTarget = (filePath: string) => {
    const { installPrefix, rest } = resolveDirectoryTarget(filePath)
    return `${installPrefix}/${rest}`
}

/**
 * Derives the generated registry item name for a non-component support module (`lib/cn` -> `lib-cn`).
 */
export const toSupportItemName = (moduleId: string) => moduleId.replace(/[/.]/g, '-')

const toTitle = (name: string) =>
    name
        .split('-')
        .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
        .join(' ')

const resolveSourceFile = (moduleId: string, sources: ReadonlyMap<string, string>) => {
    const candidate = SOURCE_EXTENSIONS.map((extension) => `${moduleId}${extension}`).find((filePath) => sources.has(filePath))

    if (!candidate) {
        throw new Error(`Unresolved package module: ${moduleId}`)
    }

    return candidate
}

const toVersionedDependency = (packageName: string, peerDependencies: Readonly<Record<string, string>>) => {
    const range = peerDependencies[packageName]

    if (!range) {
        throw new Error(`Package ${packageName} is imported by a component but missing from peerDependencies`)
    }

    return `${packageName}@${range}`
}

/**
 * Splits a module's imports into npm packages and package-relative module ids.
 */
export const analyzeModuleImports = (filePath: string, source: string) => {
    const specifiers = collectModuleSpecifiers(source, filePath).map(({ specifier }) => specifier)

    return {
        packages: unique(specifiers.filter((specifier) => !isRelativeSpecifier(specifier)).map(toPackageName)),
        moduleIds: unique(specifiers.filter(isRelativeSpecifier).map((specifier) => resolveModuleId(filePath, specifier))),
    }
}

/**
 * Builds a registry dependency reference: `@sharpening/<item>` by default, or `<baseUrl>/<item>.json` when a base URL or absolute directory is given.
 */
export const toRegistryDependency = (moduleId: string, baseUrl?: string) => {
    const itemName = isComponentModule(moduleId) ? splitModuleId(moduleId).rest : toSupportItemName(moduleId)

    if (baseUrl) {
        return `${baseUrl.replace(/\/+$/, '')}/${itemName}.json`
    }

    return `${REGISTRY_NAMESPACE}/${itemName}`
}

const toRegistryFile = (filePath: string, source: string): RegistryItemFile => {
    return {
        path: `${REGISTRY_STYLE}/${filePath}`,
        type: isComponentModule(filePath) ? 'registry:ui' : 'registry:lib',
        target: toInstallTarget(filePath),
        content: rewriteModuleSpecifiers(source, filePath, (specifier) =>
            isRelativeSpecifier(specifier) ? toRegistryImportPath(resolveModuleId(filePath, specifier)) : specifier,
        ),
    }
}

type ModuleItemContext = Pick<RegistryBuildInput, 'sources' | 'peerDependencies'> & RegistryBuildOptions

const createModuleItem = (
    name: string,
    type: 'registry:ui' | 'registry:lib',
    filePath: string,
    { sources, peerDependencies, baseUrl }: ModuleItemContext,
): RegistryItem => {
    const source = sources.get(filePath) ?? ''
    const { packages, moduleIds } = analyzeModuleImports(filePath, source)
    const kind = type === 'registry:ui' ? 'component' : 'support module'

    return {
        $schema: REGISTRY_ITEM_SCHEMA_URL,
        name,
        type,
        title: toTitle(name),
        description: `Sharpening ${toTitle(name)} ${kind}.`,
        dependencies: packages
            .filter((packageName) => !FRAMEWORK_PACKAGES.has(packageName))
            .map((packageName) => toVersionedDependency(packageName, peerDependencies)),
        registryDependencies: unique(
            moduleIds.map((moduleId) => toRegistryDependency(stripSourceExtension(resolveSourceFile(moduleId, sources)), baseUrl)),
        ),
        files: [toRegistryFile(filePath, source)],
    }
}

const collectSupportModuleIds = (entryFiles: readonly string[], sources: ReadonlyMap<string, string>) => {
    const visited = new Set<string>()

    const walk = (filePath: string) => {
        analyzeModuleImports(filePath, sources.get(filePath) ?? '')
            .moduleIds.map((moduleId) => resolveSourceFile(moduleId, sources))
            .filter((resolved) => !isComponentModule(resolved) && !visited.has(resolved))
            .forEach((resolved) => {
                visited.add(resolved)
                walk(resolved)
            })
    }

    entryFiles.forEach(walk)

    return Array.from(visited).sort()
}

const normalizeWhitespace = (text: string) => text.replace(/\s+/g, ' ').trim()

const mergeCssTree = (target: CssTree, key: string, value: string | CssTree): CssTree => {
    const existing = target[key]

    if (typeof value !== 'string' && existing !== undefined && typeof existing !== 'string') {
        return {
            ...target,
            [key]: Object.entries(value).reduce((merged, [childKey, childValue]) => mergeCssTree(merged, childKey, childValue), existing),
        }
    }

    return { ...target, [key]: value }
}

const appendStatement = (tree: CssTree, statement: string) => {
    const normalized = normalizeWhitespace(statement)

    if (normalized === '') {
        return tree
    }

    if (normalized.startsWith('@')) {
        return mergeCssTree(tree, normalized, {})
    }

    const separatorIndex = normalized.indexOf(':')

    if (separatorIndex === -1) {
        throw new Error(`Invalid CSS declaration: ${normalized}`)
    }

    return mergeCssTree(tree, normalized.slice(0, separatorIndex).trim(), normalized.slice(separatorIndex + 1).trim())
}

/**
 * Parses comment-free generated CSS into the nested object format of the registry item `css` field, merging repeated selectors.
 */
export const parseCssTree = (css: string): CssTree => {
    const stack: { key: string; tree: CssTree }[] = [{ key: '', tree: {} }]
    let buffer = ''
    let quote = ''
    let parenDepth = 0

    const replaceTop = (tree: CssTree) => {
        const top = stack.at(-1)

        if (top) {
            top.tree = tree
        }
    }

    const currentTree = () => stack.at(-1)?.tree ?? {}

    Array.from(css).forEach((character) => {
        if (quote !== '') {
            buffer += character
            quote = character === quote ? '' : quote
            return
        }

        if (character === "'" || character === '"') {
            quote = character
            buffer += character
            return
        }

        if (character === '(' || character === ')') {
            parenDepth += character === '(' ? 1 : -1
            buffer += character
            return
        }

        if (parenDepth > 0) {
            buffer += character
            return
        }

        if (character === '{') {
            stack.push({ key: normalizeWhitespace(buffer), tree: {} })
            buffer = ''
            return
        }

        if (character === ';') {
            replaceTop(appendStatement(currentTree(), buffer))
            buffer = ''
            return
        }

        if (character === '}') {
            const closed = appendStatement(currentTree(), buffer)
            buffer = ''
            const block = stack.pop()

            if (!block || stack.length === 0) {
                throw new Error('Unbalanced CSS block')
            }

            replaceTop(mergeCssTree(currentTree(), block.key, closed))
            return
        }

        buffer += character
    })

    if (stack.length !== 1 || normalizeWhitespace(buffer) !== '') {
        throw new Error('Unbalanced CSS block')
    }

    return currentTree()
}

/**
 * Splits the token layer and the shadcn theme into registry `cssVars.theme` (the `@theme inline` block) and `css` (selectors, variants, base layer, keyframes),
 * dropping package-relative `@import` and `@source` rules.
 */
export const createThemeCss = (tokensCss: string, themeCss: string) => {
    const merged = Object.entries(parseCssTree(themeCss)).reduce((tree, [key, value]) => mergeCssTree(tree, key, value), parseCssTree(tokensCss))
    const themeBlock = merged[THEME_INLINE_AT_RULE] ?? {}

    if (typeof themeBlock === 'string') {
        throw new Error(`Invalid ${THEME_INLINE_AT_RULE} block`)
    }

    const theme = Object.fromEntries(
        Object.entries(themeBlock).map(([property, value]) => {
            if (typeof value !== 'string') {
                throw new Error(`Nested rule ${property} is not supported inside ${THEME_INLINE_AT_RULE}`)
            }

            return [property.replace(/^--/, ''), value]
        }),
    )
    const css = Object.fromEntries(
        Object.entries(merged).filter(([key]) => key !== THEME_INLINE_AT_RULE && !THEME_EXCLUDED_AT_RULES.some((rule) => key.startsWith(`${rule} `))),
    )

    return { theme, css }
}

const createThemeItem = (tokensCss: string, themeCss: string): RegistryItem => {
    const { theme, css } = createThemeCss(tokensCss, themeCss)

    return {
        $schema: REGISTRY_ITEM_SCHEMA_URL,
        name: THEME_ITEM_NAME,
        type: 'registry:theme',
        title: 'Sharpening Theme',
        description: 'Sharpening OKLCH tokens, Tailwind v4 theme mapping, base layer and motion keyframes.',
        dependencies: [],
        registryDependencies: [],
        files: [],
        cssVars: { theme },
        css,
        docs: 'Sharpening theme installed. Runtime presets switch with data-palette, data-theme and data-radius on <html>.',
    }
}

/**
 * Builds every registry item (81 components, support modules, theme) from in-memory sources.
 */
export const createRegistryItems = (
    { registry, sources, peerDependencies, tokensCss, themeCss }: RegistryBuildInput,
    { baseUrl }: RegistryBuildOptions = {},
) => {
    const context = { sources, peerDependencies, baseUrl }
    const componentFiles = registry.items.flatMap((item) => item.files)

    const componentItems = registry.items.map((item) => {
        const [filePath, ...extraFiles] = item.files

        if (!filePath || extraFiles.length > 0) {
            throw new Error(`Registry item ${item.name} must declare exactly one component file`)
        }

        return createModuleItem(item.name, 'registry:ui', filePath, context)
    })

    const supportItems = collectSupportModuleIds(componentFiles, sources).map((filePath) =>
        createModuleItem(toSupportItemName(stripSourceExtension(filePath)), 'registry:lib', filePath, context),
    )

    return [...componentItems, ...supportItems, createThemeItem(tokensCss, themeCss)]
}

/**
 * Builds the registry index (`registry.json`) listing every item without file contents.
 */
export const createRegistryIndex = (registry: SourceRegistry, items: readonly RegistryItem[]) => ({
    $schema: REGISTRY_SCHEMA_URL,
    name: registry.name,
    homepage: registry.homepage,
    items: items.map(({ $schema: _schema, files, css: _css, cssVars: _cssVars, ...rest }) => ({
        ...rest,
        files: files.map(({ content: _content, ...file }) => file),
    })),
})

const parseSourceRegistry = (raw: string): SourceRegistry => {
    const parsed: unknown = JSON.parse(raw)

    if (!isRecord(parsed) || typeof parsed.name !== 'string' || typeof parsed.homepage !== 'string' || !Array.isArray(parsed.items)) {
        throw new Error('Invalid packages/shadcn/registry.json')
    }

    const items = parsed.items.map((item: unknown): SourceRegistryItem => {
        if (!isRecord(item) || typeof item.name !== 'string' || item.type !== 'registry:ui' || !Array.isArray(item.files)) {
            throw new Error('Invalid registry item in packages/shadcn/registry.json')
        }

        const files = item.files.filter((file: unknown): file is string => typeof file === 'string')

        if (files.length !== item.files.length) {
            throw new Error(`Invalid file list for registry item ${item.name}`)
        }

        return { name: item.name, type: item.type, files }
    })

    return { name: parsed.name, homepage: parsed.homepage, items }
}

const parsePeerDependencies = (raw: string) => {
    const parsed: unknown = JSON.parse(raw)
    const peers = isRecord(parsed) && isRecord(parsed.peerDependencies) ? parsed.peerDependencies : {}

    return Object.fromEntries(Object.entries(peers).filter((entry): entry is [string, string] => typeof entry[1] === 'string'))
}

const isWorkspaceVersionShorthand = (value: string): value is keyof typeof WORKSPACE_VERSION_PREFIXES =>
    Object.hasOwn(WORKSPACE_VERSION_PREFIXES, value)

/**
 * Converts a `workspace:` range into the range a published manifest carries, the way `bun pm pack` does:
 * `workspace:*` becomes the exact version, `workspace:^` and `workspace:~` prefix the version, and `workspace:<range>` keeps `<range>`.
 * Other ranges are returned unchanged.
 */
export const resolveWorkspaceRange = (range: string, version: string) => {
    if (!range.startsWith(WORKSPACE_PROTOCOL)) {
        return range
    }

    const workspaceRange = range.slice(WORKSPACE_PROTOCOL.length)

    return isWorkspaceVersionShorthand(workspaceRange) ? `${WORKSPACE_VERSION_PREFIXES[workspaceRange]}${version}` : workspaceRange
}

/**
 * Replaces the `workspace:` peer ranges with the published ranges of the matching workspace packages so registry consumers can install them from npm.
 */
export const resolvePublishedPeerDependencies = (
    peerDependencies: Readonly<Record<string, string>>,
    workspaceVersions: ReadonlyMap<string, string>,
) =>
    Object.fromEntries(
        Object.entries(peerDependencies).map(([packageName, range]) => {
            if (!range.startsWith(WORKSPACE_PROTOCOL)) {
                return [packageName, range]
            }

            const version = workspaceVersions.get(packageName)

            if (version === undefined) {
                throw new Error(`Peer ${packageName}@${range} does not match any workspace package under packages/`)
            }

            return [packageName, resolveWorkspaceRange(range, version)]
        }),
    )

const readWorkspaceVersions = async () => {
    const entries = await readdir(PACKAGES_DIR, { withFileTypes: true })
    const identities = await Promise.all(
        entries
            .filter((entry) => entry.isDirectory())
            .map(async (entry) => readManifestIdentity(await readFile(path.join(PACKAGES_DIR, entry.name, 'package.json'), 'utf8'))),
    )

    return new Map(identities.map(({ name, version }) => [name, version]))
}

/**
 * Reads the shadcn package sources, registry, published peer ranges (`workspace:` ranges resolved to the workspace versions) and generated CSS from disk.
 */
export const readRegistryBuildInput = async (): Promise<RegistryBuildInput> => {
    const sourceFiles = (await Promise.all(SOURCE_DIRECTORIES.map((directory) => collectFiles(path.join(PACKAGE_DIR, directory)))))
        .flat()
        .filter((filePath) => SOURCE_EXTENSIONS.some((extension) => filePath.endsWith(extension)))
    const sourceEntries = await Promise.all(
        sourceFiles.map(async (filePath) => [toPosixPath(path.relative(PACKAGE_DIR, filePath)), await readFile(filePath, 'utf8')] as const),
    )
    const [registryRaw, packageRaw, tokensCss, themeCss, workspaceVersions] = await Promise.all([
        readFile(path.join(PACKAGE_DIR, 'registry.json'), 'utf8'),
        readFile(path.join(PACKAGE_DIR, 'package.json'), 'utf8'),
        readFile(TOKENS_CSS_PATH, 'utf8'),
        readFile(path.join(PACKAGE_DIR, 'theme.css'), 'utf8'),
        readWorkspaceVersions(),
    ])

    return {
        registry: parseSourceRegistry(registryRaw),
        sources: new Map(sourceEntries),
        peerDependencies: resolvePublishedPeerDependencies(parsePeerDependencies(packageRaw), workspaceVersions),
        tokensCss,
        themeCss,
    }
}

const toJson = (value: unknown) => `${JSON.stringify(value, null, JSON_INDENT)}\n`

/**
 * Writes every registry item plus the `registry.json` index. Without `outDir` it cleans `packages/shadcn/dist/` and writes to `dist/r/`.
 * With `outDir` it only creates or overwrites the generated JSON files and never deletes existing content of that directory.
 */
export const buildRegistry = async ({ baseUrl, outDir }: RegistryBuildOptions & { outDir?: string } = {}) => {
    const input = await readRegistryBuildInput()
    const items = createRegistryItems(input, { baseUrl })
    const outputDir = outDir ? path.resolve(outDir) : REGISTRY_OUTPUT_DIR

    if (!outDir) {
        await rm(DIST_DIR, { recursive: true, force: true })
    }

    await mkdir(outputDir, { recursive: true })
    await Promise.all([
        ...items.map((item) => writeFile(path.join(outputDir, `${item.name}.json`), toJson(item), 'utf8')),
        writeFile(path.join(outputDir, 'registry.json'), toJson(createRegistryIndex(input.registry, items)), 'utf8'),
    ])

    return items
}

/**
 * Post-processes the tsc output: appends `.js` to relative imports and asserts every `'use client'` directive survived compilation.
 */
export const fixLibraryImports = async () => {
    const { sources } = await readRegistryBuildInput()
    const outputFiles = await fixDistImports(DIST_DIR)
    const lostDirectives = await Promise.all(
        outputFiles
            .filter((filePath) => filePath.endsWith('.js'))
            .map(async (filePath) => {
                const moduleId = toPosixPath(path.relative(DIST_DIR, filePath)).replace(/\.js$/, '')
                const sourceModule = sources.get(`${moduleId}.tsx`) ?? sources.get(`${moduleId}.ts`) ?? ''
                const isLost = hasUseClientDirective(sourceModule) && !hasUseClientDirective(await readFile(filePath, 'utf8'))

                return isLost ? [moduleId] : []
            }),
    )
    const lostModuleIds = lostDirectives.flat()

    if (lostModuleIds.length > 0) {
        throw new Error(`'use client' directive lost in dist: ${lostModuleIds.join(', ')}`)
    }

    return outputFiles.length
}

if (import.meta.main) {
    const { values } = parseArgs({
        args: process.argv.slice(2),
        options: {
            'fix-lib-imports': { type: 'boolean', default: false },
            'base-url': { type: 'string' },
            'out-dir': { type: 'string' },
        },
    })

    if (values['fix-lib-imports']) {
        await fixLibraryImports()
    } else {
        await buildRegistry({ baseUrl: values['base-url'], outDir: values['out-dir'] })
    }
}
