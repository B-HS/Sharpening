import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import ts from 'typescript'
import { collectFiles } from './collect-files'
import { groupBy } from './group-by'
import { collectModuleSpecifiers } from './module-specifiers'
import { toPosixPath } from './to-posix-path'

const SOURCE_ROOTS = [
    'apps/showcase/src',
    'apps/showcase/e2e',
    'packages/shadcn/components',
    'packages/shadcn/internal',
    'packages/shadcn/lib',
] as const
const SOURCE_PATTERN = /\.tsx?$/
const APP_DIR = 'apps/showcase/src/app/'
const E2E_DIR = 'apps/showcase/e2e/'
const SPEC_SUFFIX = '.e2e.ts'
const SHOWCASE_TSCONFIG = 'apps/showcase/tsconfig.json'
const E2E_TSCONFIG = 'apps/showcase/e2e/tsconfig.json'
const DEMO_LOADER_FILES = [
    'apps/showcase/src/widgets/component-doc/component-server-demo-loaders.generated.ts',
    'apps/showcase/src/features/component-doc/component-client-demo.generated.client.tsx',
]
const DEMO_LOADER_ENTRY_PATTERN = /^\s*'?([a-z0-9-]+)'?:.*\bimport\('([^']+)'\)/gm
const WORKSPACE_SCOPE = '@sharpening/'
const PACKAGE_NODE_PREFIX = 'pkg:'
const PACKAGE_SPECIFIER_SEGMENTS = 2
const PARENT_PATH_PREFIX = '..'
const STATIC_PAGE_PATTERN = /^apps\/showcase\/src\/app\/((?:[^/[]+\/)*)page\.tsx$/
const COMPONENTS_ROUTE = '/components'
const HASH_FIELD_SEPARATOR = '\0'

export type E2eImportGraph = Awaited<ReturnType<typeof buildE2eImportGraph>>

const loadCompilerOptions = (configPath: string) => {
    const parsed = ts.getParsedCommandLineOfConfigFile(configPath, undefined, {
        ...ts.sys,
        onUnRecoverableConfigFileDiagnostic: (diagnostic) => {
            throw new Error(ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'))
        },
    })
    if (!parsed) {
        throw new Error(`tsconfig 를 읽지 못했습니다: ${configPath}`)
    }

    return parsed.options
}

const resolveSpecifier = (specifier: string, containingFile: string, options: ts.CompilerOptions, rootDir: string) => {
    if (specifier.startsWith(WORKSPACE_SCOPE)) {
        return `${PACKAGE_NODE_PREFIX}${specifier.split('/').slice(0, PACKAGE_SPECIFIER_SEGMENTS).join('/')}`
    }

    const resolved = ts.resolveModuleName(specifier, containingFile, options, ts.sys).resolvedModule
    if (!resolved || resolved.isExternalLibraryImport) {
        return undefined
    }

    const relativePath = toPosixPath(path.relative(rootDir, ts.sys.realpath?.(resolved.resolvedFileName) ?? resolved.resolvedFileName))

    return relativePath.startsWith(PARENT_PATH_PREFIX) ? undefined : relativePath
}

const toEdgeMap = (pairs: readonly (readonly [string, string])[]) =>
    new Map([...groupBy(pairs, ([key]) => key)].map(([key, grouped]) => [key, new Set(grouped.map(([, value]) => value))] as const))

const collectE2eImports = (start: string, imports: ReadonlyMap<string, ReadonlySet<string>>) => {
    const reached = new Set([start])
    const pending = [start]

    while (pending.length > 0) {
        const current = pending.pop()
        const targets = current ? imports.get(current) : undefined
        for (const target of targets ?? []) {
            if (target.startsWith(E2E_DIR) && !reached.has(target)) {
                reached.add(target)
                pending.push(target)
            }
        }
    }

    return [...reached].sort()
}

/**
 * Reads the showcase, its shadcn sources and its E2E code and builds what the E2E selection needs: reverse import edges, the
 * component slug of every demo file, a content hash per spec that covers the E2E modules it imports, and every path the app serves.
 * Imports from the generated demo loaders to the demos are left out, so a demo change reaches only its own component route.
 * @param rootDir - absolute repository root
 */
export const buildE2eImportGraph = async (rootDir: string) => {
    const showcaseOptions = loadCompilerOptions(path.join(rootDir, SHOWCASE_TSCONFIG))
    const e2eOptions = loadCompilerOptions(path.join(rootDir, E2E_TSCONFIG))
    const collected = await Promise.all(SOURCE_ROOTS.map((root) => collectFiles(path.join(rootDir, root))))
    const files = collected
        .flat()
        .filter((filePath) => SOURCE_PATTERN.test(filePath))
        .map((filePath) => toPosixPath(path.relative(rootDir, filePath)))
        .sort()
    const sources = new Map(await Promise.all(files.map(async (file) => [file, await readFile(path.join(rootDir, file), 'utf8')] as const)))
    const resolveFrom = (file: string, specifier: string) =>
        resolveSpecifier(specifier, path.join(rootDir, file), file.startsWith(E2E_DIR) ? e2eOptions : showcaseOptions, rootDir)

    const demoSlugs = new Map(
        DEMO_LOADER_FILES.flatMap((file) =>
            [...(sources.get(file) ?? '').matchAll(DEMO_LOADER_ENTRY_PATTERN)].flatMap(([, slug, specifier]) => {
                const target = slug && specifier ? resolveFrom(file, specifier) : undefined

                return slug && target ? [[target, slug] as const] : []
            }),
        ),
    )
    const edges = files.flatMap((file) =>
        collectModuleSpecifiers(sources.get(file) ?? '', file).flatMap(({ specifier }) => {
            const target = resolveFrom(file, specifier)
            const isDemoLoad = DEMO_LOADER_FILES.includes(file) && target !== undefined && demoSlugs.has(target)

            return target && !isDemoLoad ? [[file, target] as const] : []
        }),
    )
    const imports = toEdgeMap(edges)
    const specHashes = new Map(
        files
            .filter((file) => file.startsWith(E2E_DIR) && file.endsWith(SPEC_SUFFIX))
            .map((file) => {
                const hash = createHash('sha256')
                for (const module of collectE2eImports(file, imports)) {
                    hash.update([module, sources.get(module) ?? '', ''].join(HASH_FIELD_SEPARATOR))
                }

                return [file, hash.digest('hex')] as const
            }),
    )
    const staticRoutes = files.flatMap((file) => {
        const directories = STATIC_PAGE_PATTERN.exec(file)?.[1]

        return directories === undefined ? [] : [`/${directories.slice(0, -1)}`]
    })

    return {
        importers: toEdgeMap(edges.map(([from, to]) => [to, from] as const)),
        demoSlugs,
        specHashes,
        knownRoutes: new Set([...staticRoutes, ...[...demoSlugs.values()].map((slug) => `${COMPONENTS_ROUTE}/${slug}`)]),
        hasAppFiles: files.some((file) => file.startsWith(APP_DIR)),
    }
}
