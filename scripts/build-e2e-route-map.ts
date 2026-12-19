import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { toTestKey, type RouteMap } from './lib/e2e-impact'
import { buildE2eImportGraph } from './lib/e2e-import-graph'
import { collectReportTests, type ReportedTest } from './lib/e2e-report'
import { groupBy } from './lib/group-by'
import { listE2eTests } from './select-e2e'

const ROOT_DIR = path.resolve(import.meta.dir, '..')
const SHOWCASE_DIR = path.join(ROOT_DIR, 'apps/showcase')
const E2E_DIR = 'apps/showcase/e2e/'
const REPORT_FILE = 'apps/showcase/test-results/e2e-report.json'
const ROUTE_MAP_FILE = 'apps/showcase/e2e/route-map.json'
const FLAG_RUN = '--run'
const VISUAL_TAG = '@visual'
const EXIT_SUCCESS = 0
const INDENT = '    '
const MISSING_SAMPLE_LIMIT = 5
const ROOT_ROUTE = '/'
const TRAILING_SLASH_PATTERN = /\/+$/

const USAGE = [
    '사용법: bun run scripts/build-e2e-route-map.ts [--run]',
    `  ${REPORT_FILE} 의 실행 결과에서 테스트마다 방문한 경로를 읽어 ${ROUTE_MAP_FILE} 을 다시 만든다.`,
    '  기본은 마지막 E2E 실행의 결과를 쓴다. 시각 스냅샷을 뺀 지금의 테스트가 모두 그 결과에 통과로 들어 있어야 한다.',
    '  --run 은 시각 스냅샷을 뺀 E2E 를 먼저 실행한 뒤 그 결과로 만든다.',
].join('\n')

const toRoutePath = (route: string) => route.replace(TRAILING_SLASH_PATTERN, '') || ROOT_ROUTE

/**
 * Builds the route map from the tests of a full run: per spec, its current hash and the sorted routes every test visited.
 * @param reported - tests of the run with the routes they recorded
 * @param specHashes - current content hash of every spec, keyed by repository-relative path
 */
export const toRouteMap = (reported: readonly ReportedTest[], specHashes: ReadonlyMap<string, string>): RouteMap => ({
    specs: Object.fromEntries(
        [...groupBy(reported, ({ file }) => file)]
            .sort(([first], [second]) => first.localeCompare(second))
            .map(([file, tests]) => [
                file,
                {
                    hash: specHashes.get(`${E2E_DIR}${file}`) ?? '',
                    tests: Object.fromEntries(
                        tests
                            .map((test) => [toTestKey(test), [...new Set(test.routes.map(toRoutePath))].sort()] as const)
                            .sort(([first], [second]) => first.localeCompare(second)),
                    ),
                },
            ]),
    ),
})

/**
 * Serializes the route map with one test per line, so a regenerated map changes only the lines of the tests that changed.
 * @param routeMap - route map to write
 */
export const formatRouteMap = ({ specs }: RouteMap) => {
    const specBlocks = Object.entries(specs).map(([file, { hash, tests }]) => {
        const testLines = Object.entries(tests).map(([key, routes]) => `${INDENT.repeat(4)}${JSON.stringify(key)}: ${JSON.stringify(routes)}`)

        return [
            `${INDENT.repeat(2)}${JSON.stringify(file)}: {`,
            `${INDENT.repeat(3)}"hash": ${JSON.stringify(hash)},`,
            `${INDENT.repeat(3)}"tests": {`,
            testLines.join(',\n'),
            `${INDENT.repeat(3)}}`,
            `${INDENT.repeat(2)}}`,
        ].join('\n')
    })

    return ['{', `${INDENT}"specs": {`, specBlocks.join(',\n'), `${INDENT}}`, '}', ''].join('\n')
}

const runE2e = async () => {
    const child = Bun.spawn([process.execPath, 'x', 'playwright', 'test', '--grep-invert', VISUAL_TAG], {
        cwd: SHOWCASE_DIR,
        stdin: 'ignore',
        stdout: 'inherit',
        stderr: 'inherit',
    })

    return child.exited
}

/**
 * Rebuilds the route map from the last E2E report after checking that the report holds every current non-visual test as passed.
 * @param argv - arguments after the script name
 */
export const runBuildRouteMap = async (argv: readonly string[]) => {
    const unknown = argv.filter((argument) => argument !== FLAG_RUN)
    if (unknown.length > 0) {
        throw new Error(`알 수 없는 인자: ${unknown.join(' ')}\n${USAGE}`)
    }
    if (argv.includes(FLAG_RUN) && (await runE2e()) !== EXIT_SUCCESS) {
        throw new Error('E2E 실행이 실패해 경로 지도를 만들지 않았습니다.')
    }

    const reportFile = Bun.file(path.join(ROOT_DIR, REPORT_FILE))
    if (!(await reportFile.exists())) {
        throw new Error(`${REPORT_FILE} 이 없습니다. bun run test:e2e 를 먼저 실행하거나 --run 을 붙입니다.`)
    }

    const report: unknown = await reportFile.json()
    const passed = new Map(
        collectReportTests(report)
            .filter(({ isPassed }) => isPassed)
            .map((test) => [toTestKey(test), test] as const),
    )
    const current = await listE2eTests()
    const missing = current.filter((test) => !passed.has(toTestKey(test)))
    if (missing.length > 0) {
        const sample = missing.slice(0, MISSING_SAMPLE_LIMIT).map(({ file, titlePath }) => `  - ${[file, ...titlePath].join(' › ')}`)
        throw new Error(
            [
                `마지막 E2E 결과에 통과로 들어 있지 않은 테스트가 ${missing.length}건 있습니다. 전체를 다시 실행합니다(bun run test:e2e).`,
                ...sample,
            ].join('\n'),
        )
    }

    const graph = await buildE2eImportGraph(ROOT_DIR)
    const reported = current.flatMap((test) => {
        const recorded = passed.get(toTestKey(test))

        return recorded ? [recorded] : []
    })
    await writeFile(path.join(ROOT_DIR, ROUTE_MAP_FILE), formatRouteMap(toRouteMap(reported, graph.specHashes)), 'utf8')
    console.log(`경로 지도를 만들었습니다: ${ROUTE_MAP_FILE} (스펙 ${new Set(reported.map(({ file }) => file)).size}개, 테스트 ${reported.length}건)`)
}

if (import.meta.main) {
    try {
        await runBuildRouteMap(process.argv.slice(2))
    } catch (error) {
        console.error(error instanceof Error ? error.message : error)
        process.exitCode = 1
    }
}
