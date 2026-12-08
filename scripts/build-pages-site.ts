import { cp, mkdir, readdir, readFile, rm } from 'node:fs/promises'
import path from 'node:path'
import { buildSkillsBundle, type SkillsBundleResult } from './build-skills-bundle'
import { formatByteSize } from './pack-packages'

const ROOT_DIR = path.resolve(import.meta.dir, '..')
const SHOWCASE_DIR_SEGMENTS = ['apps', 'showcase'] as const
const SHOWCASE_EXPORT_DIR_NAME = 'out'
const OUTPUT_DIR_SEGMENTS = ['dist', 'pages-site'] as const
const SHOWCASE_BUILD_ARGS = ['run', 'build'] as const
const SHORT_COMMIT_LENGTH = 7
const EXIT_SUCCESS = 0
const LINE_BREAK = '\n'
const POSIX_SEPARATOR = '/'
const HTML_EXTENSION = '.html'
const INDEX_FILE_NAME = 'index.html'
const NOT_FOUND_FILE_NAME = '404.html'
const NEXT_STATIC_DIR_PREFIX = '_next/static/'
const HIDDEN_SEGMENT_PREFIX = '.'
const FRAGMENT_PREFIX = '#'
const URL_SCHEME_PATTERN = /^[a-z][a-z\d+.-]*:/i
const SRCSET_CANDIDATE_SEPARATOR = ','
const SRCSET_DESCRIPTOR_PATTERN = /\s+/
const REFERENCE_SELECTOR = '[href], [src], [srcset]'
const REFERENCE_ATTRIBUTES = ['href', 'src', 'srcset'] as const
const HTML_ENTITY_PATTERN = /&(?:#(\d+)|#x([\da-f]+)|(amp|lt|gt|quot|apos));/gi
const HTML_NAMED_ENTITIES = new Map([
    ['amp', '&'],
    ['lt', '<'],
    ['gt', '>'],
    ['quot', '"'],
    ['apos', "'"],
])
const HEX_RADIX = 16
const MAX_CODE_POINT = 0x10ffff

/**
 * Origin of the GitHub Pages site.
 */
export const PAGES_ORIGIN = 'https://b-hs.github.io'

const PAGES_HOSTNAME = new URL(PAGES_ORIGIN).hostname

/**
 * Path prefix of the project site. GitHub Pages paths are case-sensitive.
 */
export const PAGES_BASE_PATH = '/Sharpening'

/**
 * Environment variable that switches the showcase `next.config.ts` to the static export for Pages and sets its base path.
 */
export const PAGES_BASE_PATH_ENV = 'NEXT_PUBLIC_SHOWCASE_PAGES_BASE_PATH'

/**
 * Environment variable that gives the showcase `/skills` page the commit of the skills bundle built for the same site.
 */
export const SKILLS_BUNDLE_COMMIT_ENV = 'NEXT_PUBLIC_SKILLS_BUNDLE_COMMIT'

/**
 * Environment variable that gives the showcase `/skills` page the SHA-256 of the skills bundle zip built for the same site.
 */
export const SKILLS_BUNDLE_SHA256_ENV = 'NEXT_PUBLIC_SKILLS_BUNDLE_SHA256'

/**
 * Files the assembled site must have besides the skills bundle files.
 */
export const REQUIRED_SITE_FILES = [INDEX_FILE_NAME, NOT_FOUND_FILE_NAME] as const

const USAGE = [
    '사용법: bun run scripts/build-pages-site.ts',
    '  skills 묶음(dist/skills-site)을 만들고, 쇼케이스를 GitHub Pages 용 정적 사이트로 내보낸 뒤(apps/showcase/out),',
    `  둘을 dist/pages-site 에 합친다. 사이트 주소는 ${PAGES_ORIGIN}${PAGES_BASE_PATH}/ 이다.`,
    '  합친 사이트의 모든 HTML 내부 참조(href · src · srcset)가 사이트 안의 파일로 해석되지 않거나 필수 파일이 없으면 실패한다.',
    '  쇼케이스 .next 는 내보내기 빌드로 바뀌므로 next start(E2E) 전에는 bun run build 를 다시 실행한다.',
].join(LINE_BREAK)

type ReferenceAttribute = (typeof REFERENCE_ATTRIBUTES)[number]

/**
 * One URL-bearing attribute value found in an HTML document. `srcset` yields one reference per image candidate.
 */
export type SiteReference = {
    attribute: ReferenceAttribute
    value: string
}

/**
 * A reference of one page that does not resolve to a file of the assembled site.
 */
export type ReferenceProblem = SiteReference & {
    page: string
    reason: string
}

/**
 * One entry of the site tree: its slash-separated path relative to the site root and what it is.
 */
export type SiteEntry = {
    path: string
    kind: 'file' | 'symlink' | 'other'
}

/**
 * One top-level entry of the assembled site and the folder it is copied from.
 */
export type AssemblyEntry = {
    name: string
    source: 'showcase' | 'skills'
}

export type PagesSiteResult = Awaited<ReturnType<typeof buildPagesSite>>

type ReferenceInspection = { isInternal: false } | { isInternal: true; problem: string | undefined }

type ShowcaseExportEnv = ReturnType<typeof createShowcaseExportEnv>

/**
 * Decodes the numeric character references and the `&amp;` `&lt;` `&gt;` `&quot;` `&apos;` entities of an attribute value.
 */
export const decodeHtmlEntities = (text: string) =>
    text.replace(HTML_ENTITY_PATTERN, (entity, decimal: string | undefined, hex: string | undefined, name: string | undefined) => {
        if (name !== undefined) {
            return HTML_NAMED_ENTITIES.get(name.toLowerCase()) ?? entity
        }

        const codePoint = decimal === undefined ? Number.parseInt(hex ?? '', HEX_RADIX) : Number(decimal)

        return Number.isInteger(codePoint) && codePoint <= MAX_CODE_POINT ? String.fromCodePoint(codePoint) : entity
    })

const toSrcsetUrls = (srcset: string) =>
    srcset
        .split(SRCSET_CANDIDATE_SEPARATOR)
        .map((candidate) => candidate.trim().split(SRCSET_DESCRIPTOR_PATTERN)[0] ?? '')
        .filter((url) => url !== '')

/**
 * Returns the `href`, `src` and `srcset` values of every element in document order, decoded. Text inside `<script>` and other raw text
 * elements is not read, so URLs inside inline payloads are not reported.
 */
export const extractHtmlReferences = (html: string) => {
    let references: readonly SiteReference[] = []

    new HTMLRewriter()
        .on(REFERENCE_SELECTOR, {
            element: (element) => {
                const found = REFERENCE_ATTRIBUTES.flatMap((attribute): readonly SiteReference[] => {
                    const raw = element.getAttribute(attribute)
                    if (raw === null) {
                        return []
                    }

                    const value = decodeHtmlEntities(raw)

                    return attribute === 'srcset' ? toSrcsetUrls(value).map((url) => ({ attribute, value: url })) : [{ attribute, value }]
                })
                references = [...references, ...found]
            },
        })
        .transform(html)

    return references
}

/**
 * Returns the URL path a GitHub Pages project site serves an HTML file at: `index.html` files at their folder with a trailing slash, other
 * files without the `.html` extension (GitHub Pages serves `<path>.html` for `<path>`).
 */
export const toPagePath = (htmlFile: string) => {
    if (htmlFile === INDEX_FILE_NAME) {
        return `${PAGES_BASE_PATH}/`
    }
    if (htmlFile.endsWith(`${POSIX_SEPARATOR}${INDEX_FILE_NAME}`)) {
        return `${PAGES_BASE_PATH}/${htmlFile.slice(0, -INDEX_FILE_NAME.length)}`
    }

    return `${PAGES_BASE_PATH}/${htmlFile.slice(0, -HTML_EXTENSION.length)}`
}

/**
 * Resolves a decoded site path (the part after the base path) the way GitHub Pages does: the exact file, then `<path>.html`, then
 * `<path>/index.html`; a path ending in `/` (or the site root) only matches its `index.html`. Returns the matching file or `undefined`.
 */
export const resolveSiteFile = (sitePath: string, files: ReadonlySet<string>) => {
    const relative = sitePath.startsWith(POSIX_SEPARATOR) ? sitePath.slice(1) : sitePath
    const candidates =
        relative === '' || relative.endsWith(POSIX_SEPARATOR)
            ? [`${relative}${INDEX_FILE_NAME}`]
            : [relative, `${relative}${HTML_EXTENSION}`, `${relative}${POSIX_SEPARATOR}${INDEX_FILE_NAME}`]

    return candidates.find((candidate) => files.has(candidate))
}

const isRelativeReference = (value: string) => !value.startsWith(POSIX_SEPARATOR) && !URL_SCHEME_PATTERN.test(value)

const decodePathOrUndefined = (pathname: string) => {
    try {
        return decodeURIComponent(pathname)
    } catch {
        return undefined
    }
}

/**
 * Classifies one reference of a page. References to other hosts, `mailto:`, `data:` and fragment-only links are not internal. Internal
 * references (root-relative, relative, or absolute on the {@link PAGES_ORIGIN} host with any scheme) must stay under {@link PAGES_BASE_PATH}
 * and resolve to a site file. The 404 page is served at any missing path, so a relative reference on it is a problem.
 */
export const inspectReference = (page: string, value: string, files: ReadonlySet<string>): ReferenceInspection => {
    const trimmed = value.trim()
    if (trimmed === '' || trimmed.startsWith(FRAGMENT_PREFIX)) {
        return { isInternal: false }
    }
    if (page === NOT_FOUND_FILE_NAME && isRelativeReference(trimmed)) {
        return { isInternal: true, problem: `${NOT_FOUND_FILE_NAME} 는 어느 경로에서나 보이므로 상대 경로를 쓰지 않습니다` }
    }
    const pageUrl = `${PAGES_ORIGIN}${toPagePath(page)}`
    if (!URL.canParse(trimmed, pageUrl)) {
        return { isInternal: true, problem: 'URL 로 해석할 수 없습니다' }
    }

    const url = new URL(trimmed, pageUrl)
    if (url.hostname !== PAGES_HOSTNAME) {
        return { isInternal: false }
    }
    if (url.pathname !== PAGES_BASE_PATH && !url.pathname.startsWith(`${PAGES_BASE_PATH}${POSIX_SEPARATOR}`)) {
        return { isInternal: true, problem: `사이트 경로 접두어(${PAGES_BASE_PATH})가 없습니다` }
    }

    const sitePath = decodePathOrUndefined(url.pathname.slice(PAGES_BASE_PATH.length))
    if (sitePath === undefined) {
        return { isInternal: true, problem: '경로의 퍼센트 인코딩을 풀 수 없습니다' }
    }

    return { isInternal: true, problem: resolveSiteFile(sitePath, files) === undefined ? '사이트 안의 파일로 해석되지 않습니다' : undefined }
}

/**
 * Lists the top-level entries of the assembled site, the showcase export first, and the skills files whose names the export already uses.
 */
export const planSiteAssembly = (showcaseEntries: readonly string[], skillsFiles: readonly string[]) => ({
    entries: [
        ...showcaseEntries.map((name): AssemblyEntry => ({ name, source: 'showcase' })),
        ...skillsFiles.filter((name) => !showcaseEntries.includes(name)).map((name): AssemblyEntry => ({ name, source: 'skills' })),
    ],
    collisions: skillsFiles.filter((name) => showcaseEntries.includes(name)),
})

const hasHiddenSegment = (entryPath: string) => entryPath.split(POSIX_SEPARATOR).some((segment) => segment.startsWith(HIDDEN_SEGMENT_PREFIX))

/**
 * Returns the problems of the site tree that do not need the page contents: symbolic links and special files (the Pages artifact may only
 * hold files and folders), hidden entries (`upload-pages-artifact` leaves them out), missing required files and a missing `_next/static`.
 */
export const findTreeProblems = (entries: readonly SiteEntry[], requiredFiles: readonly string[]) => {
    const files = new Set(entries.filter((entry) => entry.kind === 'file').map((entry) => entry.path))

    return [
        ...entries.filter((entry) => entry.kind === 'symlink').map((entry) => `심볼릭 링크는 Pages 아티팩트에 넣을 수 없습니다: ${entry.path}`),
        ...entries.filter((entry) => entry.kind === 'other').map((entry) => `일반 파일이나 폴더가 아닌 항목입니다: ${entry.path}`),
        ...entries.filter((entry) => hasHiddenSegment(entry.path)).map((entry) => `숨김 항목은 Pages 아티팩트에서 빠집니다: ${entry.path}`),
        ...requiredFiles.filter((file) => !files.has(file)).map((file) => `필수 파일이 없습니다: ${file}`),
        ...([...files].some((file) => file.startsWith(NEXT_STATIC_DIR_PREFIX)) ? [] : [`${NEXT_STATIC_DIR_PREFIX} 아래 자산 파일이 없습니다.`]),
    ]
}

/**
 * Groups reference problems by attribute, value and reason so one broken link shared by many pages is listed once with a page count.
 */
export const formatReferenceProblems = (problems: readonly ReferenceProblem[]) => {
    const groups = problems.reduce((map, problem) => {
        const key = JSON.stringify([problem.attribute, problem.value, problem.reason])

        return map.set(key, { first: map.get(key)?.first ?? problem, pageCount: (map.get(key)?.pageCount ?? 0) + 1 })
    }, new Map<string, { first: ReferenceProblem; pageCount: number }>())

    return [...groups.values()].map(
        ({ first, pageCount }) => `${first.attribute}="${first.value}": ${first.reason} (페이지 ${pageCount}개, 예: ${first.page})`,
    )
}

const isSameOrInside = (parentDir: string, childPath: string) => {
    const relative = path.relative(parentDir, childPath)

    return relative === '' || (!path.isAbsolute(relative) && relative.split(path.sep)[0] !== '..')
}

const walkSite = async (rootDir: string, relativeDir = ''): Promise<readonly SiteEntry[]> => {
    const entries = await readdir(path.join(rootDir, relativeDir), { withFileTypes: true })
    const nested = await Promise.all(
        entries.map(async (entry): Promise<readonly SiteEntry[]> => {
            const entryPath = relativeDir === '' ? entry.name : `${relativeDir}${POSIX_SEPARATOR}${entry.name}`
            if (entry.isSymbolicLink()) {
                return [{ path: entryPath, kind: 'symlink' }]
            }
            if (entry.isDirectory()) {
                return walkSite(rootDir, entryPath)
            }

            return [{ path: entryPath, kind: entry.isFile() ? 'file' : 'other' }]
        }),
    )

    return nested.flat()
}

/**
 * Copies the showcase export and the skills files into an emptied `outputDir`. Throws, without touching `outputDir`, when a skills file name
 * is already used by the export or when `outputDir` contains one of the source folders.
 */
export const assemblePagesSite = async ({
    showcaseOutDir,
    skillsDir,
    skillsFiles,
    outputDir,
}: {
    showcaseOutDir: string
    skillsDir: string
    skillsFiles: readonly string[]
    outputDir: string
}) => {
    if ([showcaseOutDir, skillsDir].some((sourceDir) => isSameOrInside(outputDir, sourceDir))) {
        throw new Error(`출력 폴더가 원본 폴더와 같거나 그 상위라 지우지 않습니다: ${outputDir}`)
    }

    const plan = planSiteAssembly(await readdir(showcaseOutDir), skillsFiles)
    if (plan.collisions.length > 0) {
        throw new Error(`skills 묶음 파일 이름이 쇼케이스 내보내기 결과와 겹칩니다: ${plan.collisions.join(', ')}`)
    }

    await rm(outputDir, { recursive: true, force: true })
    await mkdir(outputDir, { recursive: true })
    await Promise.all(
        plan.entries.map(({ name, source }) =>
            cp(path.join(source === 'showcase' ? showcaseOutDir : skillsDir, name), path.join(outputDir, name), {
                recursive: true,
                errorOnExist: true,
                force: false,
            }),
        ),
    )

    return plan.entries
}

/**
 * Checks the assembled site: the tree rules of {@link findTreeProblems} and every internal reference of every HTML file
 * ({@link inspectReference}). Returns the counts and the problems; the caller decides whether to fail.
 */
export const verifyPagesSite = async (siteDir: string, requiredFiles: readonly string[]) => {
    const entries = await walkSite(siteDir)
    const files = new Set(entries.filter((entry) => entry.kind === 'file').map((entry) => entry.path))
    const htmlFiles = [...files].filter((file) => file.endsWith(HTML_EXTENSION)).sort()
    const pages = await Promise.all(
        htmlFiles.map(async (page) => {
            const inspections = extractHtmlReferences(await readFile(path.join(siteDir, page), 'utf8')).map((reference) => ({
                reference,
                inspection: inspectReference(page, reference.value, files),
            }))

            return {
                internalCount: inspections.filter(({ inspection }) => inspection.isInternal).length,
                problems: inspections.flatMap(({ reference, inspection }) =>
                    inspection.isInternal && inspection.problem !== undefined ? [{ ...reference, page, reason: inspection.problem }] : [],
                ),
            }
        }),
    )
    const totalBytes = [...files].reduce((total, file) => total + Bun.file(path.join(siteDir, file)).size, 0)

    return {
        fileCount: files.size,
        totalBytes,
        pageCount: htmlFiles.length,
        internalReferenceCount: pages.reduce((total, page) => total + page.internalCount, 0),
        treeProblems: findTreeProblems(entries, requiredFiles),
        referenceProblems: pages.flatMap((page) => page.problems),
    }
}

/**
 * Returns the environment of the showcase export build: the {@link PAGES_BASE_PATH} base path and the commit and zip SHA-256 of the skills
 * bundle assembled into the same site.
 */
export const createShowcaseExportEnv = (skills: Pick<SkillsBundleResult, 'commit' | 'zip'>) => ({
    [PAGES_BASE_PATH_ENV]: PAGES_BASE_PATH,
    [SKILLS_BUNDLE_COMMIT_ENV]: skills.commit,
    [SKILLS_BUNDLE_SHA256_ENV]: skills.zip.sha256,
})

const runShowcaseExportBuild = async (showcaseDir: string, exportEnv: ShowcaseExportEnv) => {
    const exitCode = await Bun.spawn([process.execPath, ...SHOWCASE_BUILD_ARGS], {
        cwd: showcaseDir,
        env: { ...process.env, ...exportEnv },
        stdin: 'ignore',
        stdout: 'inherit',
        stderr: 'inherit',
    }).exited
    if (exitCode !== EXIT_SUCCESS) {
        throw new Error(`쇼케이스 정적 내보내기 빌드가 실패했습니다(exit ${exitCode}).`)
    }
}

/**
 * Builds the GitHub Pages site into `dist/pages-site`: the skills bundle (`dist/skills-site`), the showcase static export with
 * {@link createShowcaseExportEnv}, then both merged at the site root and verified. Throws, listing every problem, when the site does not
 * pass.
 */
export const buildPagesSite = async ({ rootDir = ROOT_DIR, buildShowcase = runShowcaseExportBuild } = {}) => {
    const skills = await buildSkillsBundle({ rootDir })
    const showcaseDir = path.join(rootDir, ...SHOWCASE_DIR_SEGMENTS)
    await buildShowcase(showcaseDir, createShowcaseExportEnv(skills))

    const outputDir = path.join(rootDir, ...OUTPUT_DIR_SEGMENTS)
    await assemblePagesSite({
        showcaseOutDir: path.join(showcaseDir, SHOWCASE_EXPORT_DIR_NAME),
        skillsDir: skills.outputDir,
        skillsFiles: skills.files,
        outputDir,
    })
    const report = await verifyPagesSite(outputDir, [...REQUIRED_SITE_FILES, ...skills.files])
    const problems = [...report.treeProblems, ...formatReferenceProblems(report.referenceProblems)]
    if (problems.length > 0) {
        throw new Error(
            `Pages 사이트 검사에 실패했습니다(${problems.length}건): ${outputDir}\n${problems.map((problem) => `- ${problem}`).join(LINE_BREAK)}`,
        )
    }

    return { outputDir, skills, ...report }
}

/**
 * Formats the build summary printed by the CLI.
 */
export const formatPagesSiteSummary = (
    result: Pick<PagesSiteResult, 'outputDir' | 'fileCount' | 'totalBytes' | 'pageCount' | 'internalReferenceCount'> & {
        skills: Pick<PagesSiteResult['skills'], 'version' | 'commit' | 'files'>
    },
) => [
    `Pages 사이트를 만들었습니다: ${result.outputDir} (${PAGES_ORIGIN}${PAGES_BASE_PATH}/)`,
    `파일 ${result.fileCount}개 | ${formatByteSize(result.totalBytes)} | HTML ${result.pageCount}개 | 확인한 내부 참조 ${result.internalReferenceCount}개`,
    `skills 묶음 ${result.skills.version} (커밋 ${result.skills.commit.slice(0, SHORT_COMMIT_LENGTH)}): ${result.skills.files.join(', ')}`,
    '쇼케이스 .next 가 Pages 내보내기 빌드로 바뀌었습니다. next start(E2E) 전에는 bun run build 를 다시 실행합니다.',
]

if (import.meta.main) {
    try {
        if (process.argv.length > 2) {
            throw new Error(`알 수 없는 인자입니다: ${process.argv.slice(2).join(' ')}\n${USAGE}`)
        }
        formatPagesSiteSummary(await buildPagesSite()).forEach((line) => console.log(line))
    } catch (error: unknown) {
        console.error(error instanceof Error ? error.message : String(error))
        process.exitCode = 1
    }
}
