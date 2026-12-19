import { isRecord } from './is-record'
import type { ListedTest } from './e2e-impact'

const ROUTE_ANNOTATION_TYPE = 'route'
const PASSED_STATUS = 'expected'

/**
 * One test of a Playwright JSON report with the routes its annotations recorded and whether every project run of it passed.
 */
export type ReportedTest = ListedTest & {
    routes: readonly string[]
    isPassed: boolean
}

const toRecords = (value: unknown) => (Array.isArray(value) ? value.filter(isRecord) : [])

const toRoutes = (run: Record<string, unknown>) =>
    toRecords(run.annotations).flatMap(({ type, description }) =>
        type === ROUTE_ANNOTATION_TYPE && typeof description === 'string' ? [description] : [],
    )

const collectSuiteTests = (suite: Record<string, unknown>, file: string, describeTitles: readonly string[]): readonly ReportedTest[] => [
    ...toRecords(suite.specs).flatMap((spec) => {
        const runs = toRecords(spec.tests)

        return typeof spec.title === 'string'
            ? [
                  {
                      file,
                      titlePath: [...describeTitles, spec.title],
                      routes: [...new Set(runs.flatMap(toRoutes))],
                      isPassed: runs.length > 0 && runs.every((run) => run.status === PASSED_STATUS),
                  },
              ]
            : []
    }),
    ...toRecords(suite.suites).flatMap((child) =>
        collectSuiteTests(child, file, typeof child.title === 'string' ? [...describeTitles, child.title] : describeTitles),
    ),
]

/**
 * Flattens a Playwright JSON report, from a run or from --list, into its tests. Top-level suites are spec files; nested suites are
 * describe blocks whose titles lead the title path.
 * @param report - parsed JSON report
 */
export const collectReportTests = (report: unknown) =>
    isRecord(report)
        ? toRecords(report.suites).flatMap((suite) => (typeof suite.file === 'string' ? collectSuiteTests(suite, suite.file, []) : []))
        : []
