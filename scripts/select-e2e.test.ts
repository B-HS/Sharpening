import { describe, expect, test } from 'bun:test'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { formatRouteMap, toRouteMap } from './build-e2e-route-map'
import { collectFiles } from './lib/collect-files'
import {
    CHANGED_FILE_IMPACT,
    classifyChangedFile,
    collectE2eImpact,
    dealTestsToShards,
    matchesRouteScope,
    planShards,
    ROUTE_SCOPE_KIND,
    SELECTION_MODE,
    SELECTION_REASON,
    selectE2eTests,
    toAppRouteScope,
    toTestKey,
    toTestListLines,
    type ImportReach,
    type ListedTest,
    type RouteMap,
} from './lib/e2e-impact'
import { buildE2eImportGraph } from './lib/e2e-import-graph'
import { collectReportTests } from './lib/e2e-report'
import { toPosixPath } from './lib/to-posix-path'
import { formatSelectionSummary, parseSelectArgs, readRouteMap } from './select-e2e'

const ROOT_DIR = path.resolve(import.meta.dir, '..')
const E2E_DIR = 'apps/showcase/e2e'
const ROUTE_MAP_FILE = 'apps/showcase/e2e/route-map.json'
const SPEC_SUFFIX = '.e2e.ts'
const DIRECT_NAVIGATION_CALL = 'page.goto('
const ROUTE_OBSERVER_CALL = 'observeRoutes('
const GRAPH_TIMEOUT_MS = 30_000

const SKILLS_WIDGET = 'apps/showcase/src/widgets/skills-guide/skills-guide.tsx'
const SKILLS_PAGE = 'apps/showcase/src/app/skills/page.tsx'
const ROOT_LAYOUT = 'apps/showcase/src/app/layout.tsx'
const THEME_BAR = 'apps/showcase/src/widgets/theme-bar/theme-bar.tsx'
const TABLE_DEMO = 'apps/showcase/src/features/component-demo/table-demo.tsx'
const TOAST_SUPPORT = 'apps/showcase/e2e/support/toast.ts'
const TOAST_SPEC = 'apps/showcase/e2e/geometry/toast-stack.e2e.ts'

const REACH: ImportReach = {
    importers: new Map([
        [SKILLS_WIDGET, new Set([SKILLS_PAGE])],
        [THEME_BAR, new Set([ROOT_LAYOUT])],
        [TOAST_SUPPORT, new Set([TOAST_SPEC])],
    ]),
    demoSlugs: new Map([[TABLE_DEMO, 'table']]),
}

const KNOWN_ROUTES = new Set(['/', '/skills', '/examples', '/components', '/components/table'])

const SKILLS_TEST: ListedTest = { file: 'interaction/skills-guide.e2e.ts', titlePath: ['skills 설치 안내', '/skills 를 그린다'] }
const HOME_TEST: ListedTest = { file: 'interaction/skills-guide.e2e.ts', titlePath: ['skills 설치 안내', '메인에서 들어간다'] }
const TOAST_TEST: ListedTest = { file: 'geometry/toast-stack.e2e.ts', titlePath: ['토스트', '쌓인다'] }
const TESTS = [SKILLS_TEST, HOME_TEST, TOAST_TEST]

const SPEC_HASHES = new Map([
    [`${E2E_DIR}/${SKILLS_TEST.file}`, 'hash-skills'],
    [`${E2E_DIR}/${TOAST_TEST.file}`, 'hash-toast'],
])

const ROUTE_MAP: RouteMap = {
    specs: {
        [SKILLS_TEST.file]: { hash: 'hash-skills', tests: { [toTestKey(SKILLS_TEST)]: ['/skills'], [toTestKey(HOME_TEST)]: ['/', '/skills'] } },
        [TOAST_TEST.file]: { hash: 'hash-toast', tests: { [toTestKey(TOAST_TEST)]: ['/examples'] } },
    },
}

const select = (changedFiles: readonly string[], routeMap = ROUTE_MAP) =>
    selectE2eTests({ impact: collectE2eImpact(changedFiles, REACH), tests: TESTS, routeMap, specHashes: SPEC_HASHES, knownRoutes: KNOWN_ROUTES })

const toSelectedTitles = (selection: ReturnType<typeof select>) =>
    selection.selected.map(({ test: selected, reason }) => [selected.titlePath.at(-1), reason])

describe('변경 파일 분류', () => {
    test('문서 · 기준 이미지 · 단위 테스트 · 쇼케이스가 쓰지 않는 패키지는 E2E 에 영향이 없다', () => {
        const paths = [
            'docs/PROCESS.md',
            'README.md',
            'packages/shadcn/README.md',
            'apps/showcase/e2e/__screenshots__/darwin/chromium/home/a.png',
            'apps/showcase/e2e/route-map.json',
            'packages/native/components/sp-button.tsx',
            'packages/shadcn/tests/cn.test.ts',
            'scripts/release.test.ts',
            'distribution/install.sh',
            'fixtures/consumer-next/package.json',
            '.claude/skills/sharpening-verify/SKILL.md',
            'LICENSE',
        ]

        expect(paths.map(classifyChangedFile)).toEqual(paths.map(() => CHANGED_FILE_IMPACT.NONE))
    })

    test('쇼케이스 · shadcn 소스 · E2E 코드 · 쇼케이스가 읽는 데이터는 import 그래프로 따라간다', () => {
        const paths = [
            SKILLS_WIDGET,
            'apps/showcase/src/entities/showcase/showcase.constant.ts',
            'packages/shadcn/components/button.tsx',
            'packages/shadcn/internal/touch-target.ts',
            'apps/showcase/e2e/support/overlay.ts',
            TOAST_SPEC,
            'distribution/skills/skills.json',
            'packages/scrollbar-toc/src/dom/create-scrollbar-toc.ts',
        ]

        expect(paths.map(classifyChangedFile)).toEqual(paths.map(() => CHANGED_FILE_IMPACT.GRAPH))
    })

    test('워크플로 · 의존성 · 설정 · 스타일시트 · 선별 코드 · 규칙에 없는 경로는 전체 실행이다', () => {
        const paths = [
            '.github/workflows/ci.yml',
            'package.json',
            'bun.lock',
            'apps/showcase/next.config.ts',
            'apps/showcase/playwright.config.ts',
            'apps/showcase/src/app/globals.css',
            'packages/css/components.css',
            'packages/shadcn/theme.css',
            'tokens/color.json',
            'scripts/select-e2e.ts',
            'scripts/lib/e2e-impact.ts',
            'scripts/build-registry.ts',
            'packages/scrollbar-toc/package.json',
            'some/new/place.txt',
        ]

        expect(paths.map(classifyChangedFile)).toEqual(paths.map(() => CHANGED_FILE_IMPACT.ALL))
    })
})

describe('앱 파일의 경로 범위', () => {
    test('페이지는 자기 경로, 레이아웃은 하위 전체, 동적 구간은 하위 경로, 루트 not-found 는 맞는 경로가 없는 주소다', () => {
        expect(toAppRouteScope('apps/showcase/src/app/page.tsx')).toEqual({ kind: ROUTE_SCOPE_KIND.EXACT, path: '/' })
        expect(toAppRouteScope(SKILLS_PAGE)).toEqual({ kind: ROUTE_SCOPE_KIND.EXACT, path: '/skills' })
        expect(toAppRouteScope('apps/showcase/src/app/examples/layout.tsx')).toEqual({ kind: ROUTE_SCOPE_KIND.SUBTREE, path: '/examples' })
        expect(toAppRouteScope('apps/showcase/src/app/components/[slug]/page.tsx')).toEqual({ kind: ROUTE_SCOPE_KIND.CHILDREN, path: '/components' })
        expect(toAppRouteScope('apps/showcase/src/app/not-found.tsx')).toEqual({ kind: ROUTE_SCOPE_KIND.UNMATCHED, path: '/' })
        expect(toAppRouteScope(ROOT_LAYOUT)).toEqual({ kind: ROUTE_SCOPE_KIND.SUBTREE, path: '/' })
        expect(toAppRouteScope(SKILLS_WIDGET)).toBeUndefined()
    })

    test('범위마다 방문 경로를 다르게 대조한다', () => {
        const matches = (kind: (typeof ROUTE_SCOPE_KIND)[keyof typeof ROUTE_SCOPE_KIND], scopePath: string, route: string) =>
            matchesRouteScope({ kind, path: scopePath }, route, KNOWN_ROUTES)

        expect(matches(ROUTE_SCOPE_KIND.EXACT, '/examples', '/examples')).toBe(true)
        expect(matches(ROUTE_SCOPE_KIND.EXACT, '/examples', '/examples/tech-blog')).toBe(false)
        expect(matches(ROUTE_SCOPE_KIND.SUBTREE, '/examples', '/examples')).toBe(true)
        expect(matches(ROUTE_SCOPE_KIND.SUBTREE, '/examples', '/examples/tech-blog')).toBe(true)
        expect(matches(ROUTE_SCOPE_KIND.SUBTREE, '/examples', '/examples-old')).toBe(false)
        expect(matches(ROUTE_SCOPE_KIND.CHILDREN, '/components', '/components')).toBe(false)
        expect(matches(ROUTE_SCOPE_KIND.CHILDREN, '/components', '/components/table')).toBe(true)
        expect(matches(ROUTE_SCOPE_KIND.UNMATCHED, '/', '/components/does-not-exist')).toBe(true)
        expect(matches(ROUTE_SCOPE_KIND.UNMATCHED, '/', '/skills')).toBe(false)
    })
})

describe('영향 수집', () => {
    test('위젯을 바꾸면 그 위젯을 그리는 페이지의 경로만 영향 받는다', () => {
        const impact = collectE2eImpact([SKILLS_WIDGET, 'docs/PROCESS.md'], REACH)

        expect(impact.globalReasons).toEqual([])
        expect(impact.routeScopes).toEqual([{ kind: ROUTE_SCOPE_KIND.EXACT, path: '/skills' }])
        expect(impact.specFiles).toEqual([])
        expect(impact.ignoredFileCount).toBe(1)
    })

    test('루트 레이아웃에 닿는 변경은 닿은 길을 사유로 남기고 전체 실행이 된다', () => {
        expect(collectE2eImpact([THEME_BAR], REACH).globalReasons).toEqual([`${THEME_BAR} -> ${ROOT_LAYOUT}`])
        expect(collectE2eImpact([ROOT_LAYOUT], REACH).globalReasons).toEqual([ROOT_LAYOUT])
        expect(collectE2eImpact(['package.json'], REACH).globalReasons).toEqual(['package.json'])
    })

    test('데모 파일은 그 컴포넌트 문서 경로로, E2E 지원 모듈은 그것을 import 하는 스펙으로 이어진다', () => {
        expect(collectE2eImpact([TABLE_DEMO], REACH).routeScopes).toEqual([{ kind: ROUTE_SCOPE_KIND.EXACT, path: '/components/table' }])
        expect(collectE2eImpact([TOAST_SUPPORT], REACH).specFiles).toEqual([TOAST_SPEC])
        expect(collectE2eImpact([TOAST_SPEC], REACH).specFiles).toEqual([TOAST_SPEC])
    })
})

describe('테스트 선택', () => {
    test('영향이 없으면 아무것도 고르지 않고 전체 사유가 있으면 모두 고른다', () => {
        expect(select(['docs/PROCESS.md'])).toEqual({ mode: SELECTION_MODE.NONE, selected: [] })
        expect(select(['bun.lock']).mode).toBe(SELECTION_MODE.ALL)
        expect(select(['bun.lock']).selected).toHaveLength(TESTS.length)
    })

    test('영향 받는 경로를 방문한 테스트만 고른다', () => {
        const selection = select([SKILLS_WIDGET])

        expect(selection.mode).toBe(SELECTION_MODE.SUBSET)
        expect(toSelectedTitles(selection)).toEqual([
            ['/skills 를 그린다', SELECTION_REASON.ROUTE],
            ['메인에서 들어간다', SELECTION_REASON.ROUTE],
        ])
    })

    test('바뀐 E2E 모듈을 import 하는 스펙은 방문 경로와 무관하게 모두 고른다', () => {
        expect(toSelectedTitles(select([TOAST_SUPPORT]))).toEqual([['쌓인다', SELECTION_REASON.SPEC]])
    })

    test('지도의 해시가 지금 스펙과 다르거나 지도에 없는 테스트는 믿지 않고 고른다', () => {
        const staleMap: RouteMap = {
            specs: { ...ROUTE_MAP.specs, [TOAST_TEST.file]: { hash: 'old', tests: { [toTestKey(TOAST_TEST)]: ['/examples'] } } },
        }
        const partialMap: RouteMap = {
            specs: { ...ROUTE_MAP.specs, [SKILLS_TEST.file]: { hash: 'hash-skills', tests: { [toTestKey(SKILLS_TEST)]: ['/skills'] } } },
        }

        expect(toSelectedTitles(select([TABLE_DEMO], staleMap))).toEqual([['쌓인다', SELECTION_REASON.STALE]])
        expect(toSelectedTitles(select([TABLE_DEMO], partialMap))).toEqual([['메인에서 들어간다', SELECTION_REASON.UNMAPPED]])
        expect(select([TABLE_DEMO])).toEqual({ mode: SELECTION_MODE.NONE, selected: [] })
    })

    test('모든 테스트가 골라지면 전체 실행으로 본다', () => {
        expect(select([SKILLS_WIDGET, TOAST_SPEC]).mode).toBe(SELECTION_MODE.ALL)
    })
})

describe('테스트 목록과 샤드', () => {
    test('스펙의 테스트가 모두 골라지면 파일 한 줄, 일부면 테스트마다 한 줄을 쓴다', () => {
        expect(toTestListLines(TESTS, [TOAST_TEST, SKILLS_TEST])).toEqual([
            'geometry/toast-stack.e2e.ts',
            'interaction/skills-guide.e2e.ts › skills 설치 안내 › /skills 를 그린다',
        ])
    })

    test('테스트 300건마다 샤드 하나를 쓰고 여덟 개를 넘지 않는다', () => {
        expect(planShards(0)).toEqual([])
        expect(planShards(1)).toEqual([1])
        expect(planShards(300)).toEqual([1])
        expect(planShards(301)).toEqual([1, 2])
        expect(planShards(2163)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
        expect(planShards(100_000)).toHaveLength(8)
    })

    test('스펙마다 모든 샤드에 고르게 나누고 빠지거나 겹치는 테스트가 없다', () => {
        const tests = [
            { file: 'geometry/slow.e2e.ts', count: 257 },
            { file: 'geometry/quick.e2e.ts', count: 1900 },
            { file: 'interaction/few.e2e.ts', count: 3 },
        ].flatMap(({ file, count }) => Array.from({ length: count }, (_, index) => ({ file, titlePath: ['묶음', `${index}번째`] })))
        const shards = dealTestsToShards(tests)
        const slowCounts = shards.map((shard) => shard.tests.filter(({ file }) => file === 'geometry/slow.e2e.ts').length)
        const dealt = shards.flatMap((shard) => shard.tests.map(toTestKey))

        expect(shards.map(({ shard }) => shard)).toEqual([1, 2, 3, 4, 5, 6, 7, 8])
        expect(Math.max(...slowCounts) - Math.min(...slowCounts)).toBeLessThanOrEqual(1)
        expect(dealt).toHaveLength(tests.length)
        expect(new Set(dealt)).toEqual(new Set(tests.map(toTestKey)))
        expect(dealTestsToShards([...tests].reverse())).toEqual(shards)
        expect(dealTestsToShards([])).toEqual([])
    })
})

describe('선별 스크립트 인자와 요약', () => {
    test('--all 과 --base 가운데 하나만 받는다', () => {
        expect(parseSelectArgs(['--all'])).toEqual({ isAll: true, base: undefined, testListDir: undefined })
        expect(parseSelectArgs(['--base=abc', '--test-list-dir=lists'])).toEqual({ isAll: false, base: 'abc', testListDir: 'lists' })
        expect(() => parseSelectArgs([])).toThrow()
        expect(() => parseSelectArgs(['--all', '--base=abc'])).toThrow()
        expect(() => parseSelectArgs(['--all', '--unknown'])).toThrow()
    })

    test('요약에 결과, 기준 커밋, 사유별 건수, 영향 받는 경로를 적는다', () => {
        const impact = collectE2eImpact([SKILLS_WIDGET, 'docs/PROCESS.md'], REACH)
        const summary = formatSelectionSummary({
            selection: select([SKILLS_WIDGET]),
            impact,
            totalCount: TESTS.length,
            base: 'abc1234',
            changedFileCount: 2,
        })

        expect(summary).toContain('영향 받는 테스트만 실행 (2 / 3건, 샤드 1개)')
        expect(summary).toContain('`' + 'abc1234' + '` 과 HEAD 의 차이(바뀐 파일 2개, 영향 없는 파일 1개)')
        expect(summary).toContain('영향 받는 경로를 방문하는 테스트: 2건')
        expect(summary).toContain('exact /skills')
    })
})

describe('Playwright 보고서와 경로 지도', () => {
    const REPORT = {
        suites: [
            {
                title: 'interaction/skills-guide.e2e.ts',
                file: 'interaction/skills-guide.e2e.ts',
                suites: [
                    {
                        title: 'skills 설치 안내',
                        specs: [
                            {
                                title: '/skills 를 그린다',
                                tests: [
                                    {
                                        status: 'expected',
                                        annotations: [
                                            { type: 'route', description: '/skills/' },
                                            { type: 'route', description: '/' },
                                            { type: 'issue', description: 'ignored' },
                                        ],
                                    },
                                ],
                            },
                            { title: '메인에서 들어간다', tests: [{ status: 'unexpected', annotations: [{ type: 'route', description: '/' }] }] },
                        ],
                    },
                ],
            },
        ],
    }

    test('보고서에서 스펙 파일, describe 를 앞세운 제목 경로, 기록된 경로, 통과 여부를 읽는다', () => {
        expect(collectReportTests(REPORT)).toEqual([
            { ...SKILLS_TEST, routes: ['/skills/', '/'], isPassed: true },
            { ...HOME_TEST, routes: ['/'], isPassed: false },
        ])
        expect(collectReportTests(null)).toEqual([])
    })

    test('경로 지도는 스펙마다 지금 해시와 테스트별 정렬된 경로를 담고 테스트 한 건을 한 줄로 쓴다', () => {
        const routeMap = toRouteMap(collectReportTests(REPORT), SPEC_HASHES)
        const formatted = formatRouteMap(routeMap)

        expect(routeMap.specs[SKILLS_TEST.file]).toEqual({
            hash: 'hash-skills',
            tests: Object.fromEntries(
                [[toTestKey(SKILLS_TEST), ['/', '/skills']] as const, [toTestKey(HOME_TEST), ['/']] as const].sort(([first], [second]) =>
                    first.localeCompare(second),
                ),
            ),
        })
        expect(JSON.parse(formatted)).toEqual(routeMap)
        expect(formatted).toContain(`"${toTestKey(SKILLS_TEST)}": ["/","/skills"]`)
    })
})

describe('저장소의 import 그래프와 경로 기록', () => {
    test(
        '루트 레이아웃이 그리는 모듈은 전체 실행, 한 화면의 위젯과 데모는 그 경로만, E2E 상수는 모든 스펙에 닿는다',
        async () => {
            const graph = await buildE2eImportGraph(ROOT_DIR)
            const specCount = graph.specHashes.size

            expect(collectE2eImpact([THEME_BAR], graph).globalReasons).toEqual([`${THEME_BAR} -> ${ROOT_LAYOUT}`])
            expect(collectE2eImpact([SKILLS_WIDGET], graph)).toMatchObject({
                globalReasons: [],
                routeScopes: [{ kind: ROUTE_SCOPE_KIND.EXACT, path: '/skills' }],
                specFiles: [],
            })
            expect(collectE2eImpact([TABLE_DEMO], graph)).toMatchObject({
                globalReasons: [],
                routeScopes: [{ kind: ROUTE_SCOPE_KIND.EXACT, path: '/components/table' }],
            })
            expect(specCount).toBeGreaterThan(0)
            expect(collectE2eImpact(['apps/showcase/e2e/support/constants.ts'], graph).specFiles).toHaveLength(specCount)
            expect([...graph.knownRoutes]).toEqual(
                expect.arrayContaining(['/', '/skills', '/examples', '/examples/tech-blog', '/components', '/components/table']),
            )
        },
        GRAPH_TIMEOUT_MS,
    )

    test('page.goto 를 직접 부르는 E2E 파일은 경로 기록(observeRoutes)도 부른다', async () => {
        const files = (await collectFiles(path.join(ROOT_DIR, E2E_DIR))).filter((filePath) => filePath.endsWith('.ts'))
        const sources = await Promise.all(files.map(async (filePath) => ({ filePath, source: await readFile(filePath, 'utf8') })))
        const direct = sources.filter(({ source }) => source.includes(DIRECT_NAVIGATION_CALL))

        expect(direct.length).toBeGreaterThan(0)
        expect(direct.filter(({ source }) => !source.includes(ROUTE_OBSERVER_CALL)).map(({ filePath }) => filePath)).toEqual([])
    })

    test('커밋된 경로 지도는 생성기가 쓴 형식 그대로이고 실제 스펙 파일만 가리킨다', async () => {
        const routeMap = await readRouteMap(ROOT_DIR)
        const specFiles = (await collectFiles(path.join(ROOT_DIR, E2E_DIR)))
            .filter((filePath) => filePath.endsWith(SPEC_SUFFIX))
            .map((filePath) => toPosixPath(path.relative(path.join(ROOT_DIR, E2E_DIR), filePath)))

        expect(Object.keys(routeMap.specs).length).toBeGreaterThan(0)
        expect(Object.keys(routeMap.specs).filter((file) => !specFiles.includes(file))).toEqual([])
        expect(formatRouteMap(routeMap)).toBe(await readFile(path.join(ROOT_DIR, ROUTE_MAP_FILE), 'utf8'))
    })
})
