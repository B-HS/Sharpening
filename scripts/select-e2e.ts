import { appendFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import {
    collectE2eImpact,
    dealTestsToShards,
    planShards,
    SELECTION_MODE,
    SELECTION_REASON,
    selectE2eTests,
    toTestListLines,
    type E2eImpact,
    type E2eSelection,
    type ListedTest,
    type RouteMap,
} from './lib/e2e-impact'
import { buildE2eImportGraph } from './lib/e2e-import-graph'
import { collectReportTests } from './lib/e2e-report'
import { isRecord } from './lib/is-record'
import { isStringArray } from './lib/json-guards'

const ROOT_DIR = path.resolve(import.meta.dir, '..')
const SHOWCASE_DIR = path.join(ROOT_DIR, 'apps/showcase')
const ROUTE_MAP_FILE = 'apps/showcase/e2e/route-map.json'
const FLAG_ALL = '--all'
const BASE_FLAG_PREFIX = '--base='
const TEST_LIST_DIR_FLAG_PREFIX = '--test-list-dir='
const HEAD_REF = 'HEAD'
const VISUAL_TAG = '@visual'
const JSON_OUTPUT_ENV = 'PLAYWRIGHT_JSON_OUTPUT_FILE'
const OUTPUT_ENV = 'GITHUB_OUTPUT'
const STEP_SUMMARY_ENV = 'GITHUB_STEP_SUMMARY'
const LIST_REPORT_FILE = 'e2e-list.json'
const TEMP_DIR_PREFIX = 'sharpening-e2e-select-'
const EXIT_SUCCESS = 0
const SUMMARY_REASON_LIMIT = 10
const CODE_MARK = '`'
const EMPTY_ROUTE_MAP: RouteMap = { specs: {} }

const MODE_LABELS = {
    [SELECTION_MODE.ALL]: '전체 실행',
    [SELECTION_MODE.SUBSET]: '영향 받는 테스트만 실행',
    [SELECTION_MODE.NONE]: '실행하지 않음',
} as const

const REASON_LABELS = {
    [SELECTION_REASON.GLOBAL]: '전체에 영향을 주는 변경',
    [SELECTION_REASON.SPEC]: '바뀐 E2E 모듈을 import 하는 스펙',
    [SELECTION_REASON.STALE]: '경로 지도가 낡은 스펙',
    [SELECTION_REASON.UNMAPPED]: '경로 지도에 없는 테스트',
    [SELECTION_REASON.ROUTE]: '영향 받는 경로를 방문하는 테스트',
} as const

const USAGE = [
    '사용법: bun run scripts/select-e2e.ts (--all | --base=<커밋>) [--test-list-dir=<폴더>]',
    '  --base=<커밋> 은 그 커밋과 HEAD 의 차이로 영향 받는 E2E 테스트를 고른다. 차이를 읽지 못하면 전체를 고른다.',
    '  --all 은 차이를 보지 않고 전체를 고른다.',
    '  --test-list-dir=<폴더> 를 주면 샤드마다 Playwright --test-list 형식의 목록을 <폴더>/<샤드>.txt 에 쓴다.',
    '  결과(mode, test_count, shards)는 GITHUB_OUTPUT 이 있으면 그 파일에도 쓴다.',
].join('\n')

export type SelectOptions = ReturnType<typeof parseSelectArgs>

const toCode = (text: string) => [CODE_MARK, text, CODE_MARK].join('')

/**
 * Parses the command line of the E2E selection script.
 * @param argv - arguments after the script name
 */
export const parseSelectArgs = (argv: readonly string[]) => {
    const base = argv.find((argument) => argument.startsWith(BASE_FLAG_PREFIX))?.slice(BASE_FLAG_PREFIX.length)
    const testListDir = argv.find((argument) => argument.startsWith(TEST_LIST_DIR_FLAG_PREFIX))?.slice(TEST_LIST_DIR_FLAG_PREFIX.length)
    const isAll = argv.includes(FLAG_ALL)
    const unknown = argv.filter(
        (argument) => argument !== FLAG_ALL && !argument.startsWith(BASE_FLAG_PREFIX) && !argument.startsWith(TEST_LIST_DIR_FLAG_PREFIX),
    )

    if (unknown.length > 0) {
        throw new Error(`알 수 없는 인자: ${unknown.join(' ')}\n${USAGE}`)
    }
    if (isAll === Boolean(base)) {
        throw new Error(`--all 과 --base=<커밋> 중 하나만 지정합니다.\n${USAGE}`)
    }

    return { isAll, base, testListDir }
}

const runCommand = async (command: readonly string[], cwd: string, env?: Record<string, string>) => {
    const child = Bun.spawn([...command], { cwd, env: { ...process.env, ...env }, stdin: 'ignore', stdout: 'pipe', stderr: 'pipe' })
    const [stdout, stderr, exitCode] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited])

    return { stdout, stderr, exitCode }
}

/**
 * Lists the tests the CI E2E command would run (visual snapshots excluded) without starting the web server.
 */
export const listE2eTests = async (): Promise<readonly ListedTest[]> => {
    const workDir = await mkdtemp(path.join(tmpdir(), TEMP_DIR_PREFIX))
    const reportPath = path.join(workDir, LIST_REPORT_FILE)

    try {
        const listing = await runCommand(
            [process.execPath, 'x', 'playwright', 'test', '--list', '--reporter=json', '--grep-invert', VISUAL_TAG],
            SHOWCASE_DIR,
            { [JSON_OUTPUT_ENV]: reportPath },
        )
        if (listing.exitCode !== EXIT_SUCCESS) {
            throw new Error(`E2E 테스트 목록을 읽지 못했습니다(종료 코드 ${listing.exitCode}).\n${listing.stderr || listing.stdout}`)
        }
        const report: unknown = JSON.parse(await readFile(reportPath, 'utf8'))

        return collectReportTests(report).map(({ file, titlePath }) => ({ file, titlePath }))
    } finally {
        await rm(workDir, { recursive: true, force: true })
    }
}

const isRouteMap = (value: unknown): value is RouteMap =>
    isRecord(value) &&
    isRecord(value.specs) &&
    Object.values(value.specs).every(
        (spec) => isRecord(spec) && typeof spec.hash === 'string' && isRecord(spec.tests) && Object.values(spec.tests).every(isStringArray),
    )

/**
 * Reads the committed route map. A missing or malformed file yields an empty map, which makes every spec count as stale.
 * @param rootDir - absolute repository root
 */
export const readRouteMap = async (rootDir: string) => {
    const mapFile = Bun.file(path.join(rootDir, ROUTE_MAP_FILE))
    if (!(await mapFile.exists())) {
        return EMPTY_ROUTE_MAP
    }
    const parsed: unknown = await mapFile.json()

    return isRouteMap(parsed) ? parsed : EMPTY_ROUTE_MAP
}

const readChangedFiles = async (base: string) => {
    const diff = await runCommand(['git', 'diff', '--name-only', '--no-renames', base, HEAD_REF], ROOT_DIR)

    return diff.exitCode === EXIT_SUCCESS ? diff.stdout.split('\n').filter((line) => line.length > 0) : undefined
}

/**
 * Formats the Markdown summary of a selection: mode, compared commit, counts per reason and the first reasons for a full run.
 * @param input - selection result with the inputs that explain it
 */
export const formatSelectionSummary = ({
    selection,
    impact,
    totalCount,
    base,
    changedFileCount,
}: {
    selection: E2eSelection
    impact?: E2eImpact
    totalCount: number
    base?: string
    changedFileCount?: number
}) => {
    const reasonCounts = Object.values(SELECTION_REASON).flatMap((reason) => {
        const count = selection.selected.filter((entry) => entry.reason === reason).length

        return count > 0 ? [`    - ${REASON_LABELS[reason]}: ${count}건`] : []
    })
    const globalReasons = impact?.globalReasons ?? []
    const baseLine = base
        ? `${toCode(base)} 과 HEAD 의 차이(바뀐 파일 ${changedFileCount ?? 0}개, 영향 없는 파일 ${impact?.ignoredFileCount ?? 0}개)`
        : '차이를 보지 않음'

    return [
        '## E2E 선별',
        '',
        `- 결과: ${MODE_LABELS[selection.mode]} (${selection.selected.length} / ${totalCount}건, 샤드 ${planShards(selection.selected.length).length}개)`,
        `- 기준: ${baseLine}`,
        ...reasonCounts,
        ...(globalReasons.length > 0
            ? [`- 전체 실행 사유 ${globalReasons.length}건: ${globalReasons.slice(0, SUMMARY_REASON_LIMIT).map(toCode).join(', ')}`]
            : []),
        ...(impact && impact.routeScopes.length > 0
            ? [`- 영향 받는 경로: ${impact.routeScopes.map(({ kind, path: routePath }) => toCode(`${kind} ${routePath}`)).join(', ')}`]
            : []),
        ...(impact && impact.specFiles.length > 0 ? [`- 영향 받는 스펙 파일: ${impact.specFiles.length}개`] : []),
    ].join('\n')
}

const toUnreadableBaseImpact = (base: string): E2eImpact => ({
    ignoredFileCount: 0,
    globalReasons: [`기준 커밋 ${base} 과의 차이를 읽지 못함`],
    routeScopes: [],
    specFiles: [],
})

/**
 * Runs the selection: resolves the changed files, builds the import graph, lists the current tests and writes the test list, the
 * step outputs and the summary.
 * @param argv - arguments after the script name
 */
export const runSelect = async (argv: readonly string[]) => {
    const options = parseSelectArgs(argv)
    const tests = await listE2eTests()
    const changedFiles = options.base ? await readChangedFiles(options.base) : undefined
    const graph = await buildE2eImportGraph(ROOT_DIR)
    const impact = options.base ? (changedFiles ? collectE2eImpact(changedFiles, graph) : toUnreadableBaseImpact(options.base)) : undefined
    const selection = impact
        ? selectE2eTests({ impact, tests, routeMap: await readRouteMap(ROOT_DIR), specHashes: graph.specHashes, knownRoutes: graph.knownRoutes })
        : { mode: SELECTION_MODE.ALL, selected: tests.map((test) => ({ test, reason: SELECTION_REASON.GLOBAL })) }
    const shards = dealTestsToShards(selection.selected.map(({ test }) => test))
    const summary = formatSelectionSummary({
        selection,
        impact,
        totalCount: tests.length,
        base: options.base,
        changedFileCount: changedFiles?.length,
    })
    const outputPath = process.env[OUTPUT_ENV]
    const stepSummaryPath = process.env[STEP_SUMMARY_ENV]

    if (options.testListDir) {
        const folder = options.testListDir
        await mkdir(folder, { recursive: true })
        await Promise.all(
            shards.map((entry) => writeFile(path.join(folder, `${entry.shard}.txt`), `${toTestListLines(tests, entry.tests).join('\n')}\n`, 'utf8')),
        )
    }
    if (outputPath) {
        const outputs = [
            `mode=${selection.mode}`,
            `test_count=${selection.selected.length}`,
            `shards=${JSON.stringify(shards.map(({ shard }) => shard))}`,
        ]
        await appendFile(outputPath, `${outputs.join('\n')}\n`, 'utf8')
    }
    if (stepSummaryPath) {
        await appendFile(stepSummaryPath, `${summary}\n`, 'utf8')
    }
    console.log(summary)

    return selection
}

if (import.meta.main) {
    try {
        await runSelect(process.argv.slice(2))
    } catch (error) {
        console.error(error instanceof Error ? error.message : error)
        process.exitCode = 1
    }
}
