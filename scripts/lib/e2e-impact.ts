import { createHash } from 'node:crypto'
import { groupBy } from './group-by'

const APP_DIR = 'apps/showcase/src/app/'
const E2E_DIR = 'apps/showcase/e2e/'
const SPEC_SUFFIX = '.e2e.ts'
const PAGE_FILE = 'page.tsx'
const NOT_FOUND_FILE = 'not-found.tsx'
const ROOT_ROUTE = '/'
const COMPONENTS_ROUTE = '/components'
const DYNAMIC_SEGMENT_PREFIX = '['
const ROUTE_GROUP_PREFIX = '('
const PACKAGE_NODE_PREFIX = 'pkg:@sharpening/'
const TEST_KEY_LENGTH = 16
const TEST_LIST_SEPARATOR = ' › '
const TESTS_PER_SHARD = 300
const MAX_SHARDS = 8

const SELECTION_SOURCE_PATTERN = /^scripts\/(select-e2e|build-e2e-route-map)\.ts$|^scripts\/lib\/e2e-[^/]+\.ts$/
const PACKAGE_SOURCE_PATTERN = /^packages\/(scrollbar-toc)\/(src|scripts)\//

const NO_IMPACT_PATTERNS = [
    /^docs\//,
    /\.md$/,
    /^\.claude\//,
    /^\.agents\//,
    /^fixtures\//,
    /^packages\/native\//,
    /^ios\//,
    /^scripts\/ios-gallery\.ts$/,
    /^distribution\/(?!skills\/skills\.json$)/,
    /\.test\.tsx?$/,
    /^packages\/[^/]+\/tests\//,
    /^apps\/showcase\/e2e\/__screenshots__\//,
    /^apps\/showcase\/e2e\/route-map\.json$/,
    /(^|\/)LICENSE$/,
    /^\.gitignore$/,
    /^\.prettierignore$/,
] as const

const GRAPH_PATTERNS = [
    /^apps\/showcase\/src\/.+\.(ts|tsx|json)$/,
    /^apps\/showcase\/e2e\/.+\.ts$/,
    /^packages\/shadcn\/(components|internal|lib)\/.+\.tsx?$/,
    /^distribution\/skills\/skills\.json$/,
    PACKAGE_SOURCE_PATTERN,
] as const

export const CHANGED_FILE_IMPACT = { NONE: 'none', GRAPH: 'graph', ALL: 'all' } as const

export const ROUTE_SCOPE_KIND = { EXACT: 'exact', SUBTREE: 'subtree', CHILDREN: 'children', UNMATCHED: 'unmatched' } as const

export const SELECTION_MODE = { ALL: 'all', SUBSET: 'subset', NONE: 'none' } as const

export const SELECTION_REASON = { GLOBAL: 'global', SPEC: 'spec', STALE: 'stale', UNMAPPED: 'unmapped', ROUTE: 'route' } as const

/**
 * Part of the URL space an app file renders: one path, a path with everything below it, only the paths below it, or every path no
 * route matches.
 */
export type RouteScope = {
    kind: (typeof ROUTE_SCOPE_KIND)[keyof typeof ROUTE_SCOPE_KIND]
    path: string
}

/**
 * Reverse import edges of the showcase, its shadcn sources and its E2E code, plus the component slug each demo file belongs to.
 */
export type ImportReach = {
    importers: ReadonlyMap<string, ReadonlySet<string>>
    demoSlugs: ReadonlyMap<string, string>
}

/**
 * One Playwright test: spec path relative to the E2E directory and its describe titles followed by the test title.
 */
export type ListedTest = {
    file: string
    titlePath: readonly string[]
}

/**
 * Routes each test visited in the last recorded full run, keyed by spec path and test key, with the content hash of the spec and the
 * E2E modules it imports at recording time.
 */
export type RouteMap = {
    specs: Readonly<Record<string, { hash: string; tests: Readonly<Record<string, readonly string[]>> }>>
}

export type E2eImpact = ReturnType<typeof collectE2eImpact>

export type E2eSelection = ReturnType<typeof selectE2eTests>

/**
 * Decides how a changed file can affect the E2E run: not at all, through the import graph, or in a way that needs the whole suite.
 * Paths that match no rule need the whole suite.
 * @param filePath - repository-relative POSIX path
 */
export const classifyChangedFile = (filePath: string) => {
    if (SELECTION_SOURCE_PATTERN.test(filePath)) {
        return CHANGED_FILE_IMPACT.ALL
    }
    if (NO_IMPACT_PATTERNS.some((pattern) => pattern.test(filePath))) {
        return CHANGED_FILE_IMPACT.NONE
    }
    if (GRAPH_PATTERNS.some((pattern) => pattern.test(filePath))) {
        return CHANGED_FILE_IMPACT.GRAPH
    }

    return CHANGED_FILE_IMPACT.ALL
}

/**
 * Maps a file under the app directory to the routes it renders. Pages map to their own path, layouts and other route files to their
 * subtree, files under a dynamic segment to the paths below the static part, and the root not-found file to unmatched paths.
 * @param filePath - repository-relative POSIX path
 */
export const toAppRouteScope = (filePath: string): RouteScope | undefined => {
    if (!filePath.startsWith(APP_DIR)) {
        return undefined
    }

    const segments = filePath.slice(APP_DIR.length).split('/')
    const fileName = segments.at(-1)
    const directories = segments.slice(0, -1).filter((segment) => !segment.startsWith(ROUTE_GROUP_PREFIX))
    const dynamicIndex = directories.findIndex((segment) => segment.startsWith(DYNAMIC_SEGMENT_PREFIX))
    const staticDirectories = dynamicIndex === -1 ? directories : directories.slice(0, dynamicIndex)
    const path = `/${staticDirectories.join('/')}`

    if (fileName === NOT_FOUND_FILE && directories.length === 0) {
        return { kind: ROUTE_SCOPE_KIND.UNMATCHED, path }
    }
    if (dynamicIndex !== -1) {
        return { kind: ROUTE_SCOPE_KIND.CHILDREN, path }
    }
    if (fileName === PAGE_FILE) {
        return { kind: ROUTE_SCOPE_KIND.EXACT, path }
    }

    return { kind: ROUTE_SCOPE_KIND.SUBTREE, path }
}

const isGlobalScope = (scope: RouteScope) => scope.kind === ROUTE_SCOPE_KIND.SUBTREE && scope.path === ROOT_ROUTE

const isWithin = (base: string, route: string) => base === ROOT_ROUTE || route === base || route.startsWith(`${base}/`)

/**
 * Tells whether a visited route falls inside a route scope.
 * @param scope - scope an app file renders
 * @param route - pathname a test visited
 * @param knownRoutes - every pathname the app serves
 */
export const matchesRouteScope = (scope: RouteScope, route: string, knownRoutes: ReadonlySet<string>) => {
    if (scope.kind === ROUTE_SCOPE_KIND.EXACT) {
        return route === scope.path
    }
    if (scope.kind === ROUTE_SCOPE_KIND.SUBTREE) {
        return isWithin(scope.path, route)
    }
    if (scope.kind === ROUTE_SCOPE_KIND.CHILDREN) {
        return route !== scope.path && isWithin(scope.path, route)
    }

    return !knownRoutes.has(route)
}

const toGraphNode = (filePath: string) => {
    const packageDir = PACKAGE_SOURCE_PATTERN.exec(filePath)?.[1]

    return packageDir ? `${PACKAGE_NODE_PREFIX}${packageDir}` : filePath
}

const collectImporters = (start: string, importers: ImportReach['importers']) => {
    const reached = new Set([start])
    const pending = [start]

    while (pending.length > 0) {
        const current = pending.pop()
        const parents = current ? importers.get(current) : undefined
        for (const parent of parents ?? []) {
            if (!reached.has(parent)) {
                reached.add(parent)
                pending.push(parent)
            }
        }
    }

    return [...reached]
}

const toNodeRouteScope = (node: string, demoSlugs: ImportReach['demoSlugs']) => {
    const slug = demoSlugs.get(node)

    return slug ? { kind: ROUTE_SCOPE_KIND.EXACT, path: `${COMPONENTS_ROUTE}/${slug}` } : toAppRouteScope(node)
}

/**
 * Follows every changed file up the import graph and collects what it reaches: reasons that force the whole suite, route scopes
 * whose tests must run, and spec files that import a changed module.
 * @param changedFiles - repository-relative POSIX paths that differ from the base commit
 * @param reach - reverse import edges and demo slugs of the current tree
 */
export const collectE2eImpact = (changedFiles: readonly string[], reach: ImportReach) => {
    const classified = changedFiles.map((filePath) => ({ filePath, impact: classifyChangedFile(filePath) }))
    const reached = classified
        .filter(({ impact }) => impact === CHANGED_FILE_IMPACT.GRAPH)
        .flatMap(({ filePath }) => collectImporters(toGraphNode(filePath), reach.importers).map((node) => ({ filePath, node })))
    const scoped = reached.flatMap(({ filePath, node }) => {
        const scope = toNodeRouteScope(node, reach.demoSlugs)

        return scope ? [{ filePath, node, scope }] : []
    })
    const routeScopes = new Map(
        scoped.filter(({ scope }) => !isGlobalScope(scope)).map(({ scope }) => [`${scope.kind} ${scope.path}`, scope] as const),
    )

    return {
        ignoredFileCount: classified.filter(({ impact }) => impact === CHANGED_FILE_IMPACT.NONE).length,
        globalReasons: [
            ...classified.filter(({ impact }) => impact === CHANGED_FILE_IMPACT.ALL).map(({ filePath }) => filePath),
            ...scoped
                .filter(({ scope }) => isGlobalScope(scope))
                .map(({ filePath, node }) => (filePath === node ? filePath : `${filePath} -> ${node}`)),
        ],
        routeScopes: [...routeScopes.values()],
        specFiles: [...new Set(reached.filter(({ node }) => node.startsWith(E2E_DIR) && node.endsWith(SPEC_SUFFIX)).map(({ node }) => node))].sort(),
    }
}

/**
 * Stable short key of a test inside the route map.
 * @param test - spec path and title path of the test
 */
export const toTestKey = ({ file, titlePath }: ListedTest) =>
    createHash('sha256')
        .update([file, ...titlePath].join('\n'))
        .digest('hex')
        .slice(0, TEST_KEY_LENGTH)

const resolveSelectionReason = (
    test: ListedTest,
    { impact, routeMap, specHashes, knownRoutes }: Omit<Parameters<typeof selectE2eTests>[0], 'tests'>,
) => {
    const specPath = `${E2E_DIR}${test.file}`
    const recorded = routeMap.specs[test.file]
    const routes = recorded?.tests[toTestKey(test)]

    if (impact.specFiles.includes(specPath)) {
        return SELECTION_REASON.SPEC
    }
    if (!recorded || recorded.hash !== specHashes.get(specPath)) {
        return SELECTION_REASON.STALE
    }
    if (!routes) {
        return SELECTION_REASON.UNMAPPED
    }
    if (routes.some((route) => impact.routeScopes.some((scope) => matchesRouteScope(scope, route, knownRoutes)))) {
        return SELECTION_REASON.ROUTE
    }

    return undefined
}

/**
 * Picks the tests a change can affect. A global reason selects everything. Otherwise a test runs when its spec imports a changed
 * module, when the route map has no trustworthy record of it (spec hash differs or the test is missing), or when it visited a route
 * inside an affected scope. Without any impact nothing runs.
 * @param input - impact of the change, current tests, recorded route map, current spec hashes and the routes the app serves
 */
export const selectE2eTests = (input: {
    impact: E2eImpact
    tests: readonly ListedTest[]
    routeMap: RouteMap
    specHashes: ReadonlyMap<string, string>
    knownRoutes: ReadonlySet<string>
}) => {
    const { impact, tests } = input
    const hasImpact = impact.routeScopes.length > 0 || impact.specFiles.length > 0

    if (impact.globalReasons.length > 0) {
        return { mode: SELECTION_MODE.ALL, selected: tests.map((test) => ({ test, reason: SELECTION_REASON.GLOBAL })) }
    }
    if (!hasImpact) {
        return { mode: SELECTION_MODE.NONE, selected: [] }
    }

    const selected = tests.flatMap((test) => {
        const reason = resolveSelectionReason(test, input)

        return reason ? [{ test, reason }] : []
    })
    if (selected.length === 0) {
        return { mode: SELECTION_MODE.NONE, selected }
    }

    return { mode: selected.length === tests.length ? SELECTION_MODE.ALL : SELECTION_MODE.SUBSET, selected }
}

/**
 * Formats selected tests as lines of a Playwright test list file. A spec whose tests are all selected becomes one line with its path.
 * @param tests - every current test
 * @param selected - tests picked to run
 */
export const toTestListLines = (tests: readonly ListedTest[], selected: readonly ListedTest[]) => {
    const totals = groupBy(tests, ({ file }) => file)

    return [...groupBy(selected, ({ file }) => file)]
        .sort(([first], [second]) => first.localeCompare(second))
        .flatMap(([file, picked]) =>
            picked.length === totals.get(file)?.length ? [file] : picked.map(({ titlePath }) => [file, ...titlePath].join(TEST_LIST_SEPARATOR)),
        )
}

/**
 * Splits a test count into one-based shard indexes: one shard per 300 tests, at most eight, and none when nothing runs.
 * @param testCount - number of tests to run
 */
export const planShards = (testCount: number) =>
    Array.from({ length: Math.min(MAX_SHARDS, Math.ceil(testCount / TESTS_PER_SHARD)) }, (_, index) => index + 1)

/**
 * Deals tests out to shards one by one, spec after spec. Every shard gets an equal part of each spec, so that a slow spec does not
 * fill one shard. Within a spec the order comes from the test key, because neighbors often share what makes them slow.
 * @param tests - tests to run
 */
export const dealTestsToShards = (tests: readonly ListedTest[]) => {
    const shards = planShards(tests.length)
    const dealt = tests
        .map((test) => ({ test, key: toTestKey(test) }))
        .sort((first, second) => first.test.file.localeCompare(second.test.file) || first.key.localeCompare(second.key))

    return shards.map((shard) => ({
        shard,
        tests: dealt.filter((_, index) => index % shards.length === shard - 1).map(({ test }) => test),
    }))
}
