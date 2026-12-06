import { appendFile, readFile } from 'node:fs/promises'
import path from 'node:path'
import { isRecord } from './lib/is-record'
import { isStringArray, isStringRecord } from './lib/json-guards'
import { PACK_OUTPUT_DIR, readPackManifests, toPackStages, toTarballFileName, type PackManifest } from './pack-packages'
import { extractUnreleasedBody, loadWorkspacePackages, parseSemver, type WorkspacePackage } from './release'

const ROOT_DIR = path.resolve(import.meta.dir, '..')
const CHANGELOG_FILE = 'CHANGELOG.md'
const RELEASE_HEADING_PREFIX = '## ['
const PROCEDURE_DOCUMENT = 'docs/memory/npm-publishing.md'
const FLAG_CHECK = '--check'
const FLAG_PUBLISH = '--publish'
const FLAG_PROVENANCE = '--provenance'
const GIT_TAG_FLAG_PREFIX = '--git-tag='
const KNOWN_FLAGS = [FLAG_CHECK, FLAG_PUBLISH, FLAG_PROVENANCE]
const FLAG_VALUE_SEPARATOR = '='
const RELEASE_TAG_PREFIX = 'v'
const NPM_COMMAND = 'npm'
const PUBLISH_ACCESS = 'public'
const LATEST_DIST_TAG = 'latest'
const PRERELEASE_DIST_TAG = 'next'
const NPM_NOT_FOUND_PATTERN = /\bcode E404\b/
const TARBALL_ROOT = 'package/'
const TARBALL_MANIFEST_ENTRY = `${TARBALL_ROOT}package.json`
const REQUIRED_ROOT_FILES = ['LICENSE', 'README.md'] as const
const DEPENDENCY_FIELDS = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'] as const
const WORKSPACE_PROTOCOL = 'workspace:'
const WILDCARD = '*'
const EXIT_SUCCESS = 0
const STEP_SUMMARY_ENV = 'GITHUB_STEP_SUMMARY'

const MODE_LABELS = {
    check: '점검(태그 · 버전만)',
    'dry-run': 'dry-run(게시하지 않음)',
    publish: '게시',
} as const

const OUTCOME_LABELS = {
    published: '게시함',
    'dry-run': 'dry-run 통과(게시하지 않음)',
    skipped: '이미 게시된 버전이라 건너뜀',
    'lookup-failed': '레지스트리 조회 실패(npm view)',
    'publish-failed': 'npm publish 실패',
    'not-run': '실행하지 않음(앞 패키지 실패)',
} as const

const FAILED_OUTCOMES = ['lookup-failed', 'publish-failed', 'not-run'] as const

const USAGE = [
    '사용법: bun run scripts/publish-packages.ts [--check] [--git-tag=v<버전>] [--publish [--provenance]]',
    '  기본은 dry-run 이다. 버전을 점검한 뒤 dist/packages 의 tarball 을 의존 순서대로 npm publish --dry-run 한다(레지스트리에 올리지 않는다).',
    '  --check 는 태그와 package.json 버전만 점검한다(tarball 과 네트워크를 쓰지 않는다).',
    '  --git-tag=v<버전> 을 주면 태그 버전과 루트 · packages/* · apps/* 의 version 이 모두 같은지 확인한다.',
    '  --publish 일 때만 실제로 게시하며 --git-tag 가 필요하다. --provenance 는 --publish 와 함께 npm publish 에 넘긴다.',
    '  이미 게시된 버전은 건너뛴다. 인증은 npm 설정(NODE_AUTH_TOKEN 등)에 맡기고 이 스크립트는 토큰을 읽지 않는다.',
    `  절차는 ${PROCEDURE_DOCUMENT} 에 있다.`,
].join('\n')

export type PublishOptions = ReturnType<typeof parsePublishArgs>

export type PublishOutcome = keyof typeof OUTCOME_LABELS

/**
 * Outcome of one package. `exitCode` is set when `npm publish` itself failed.
 */
export type PublishResult = {
    name: string
    outcome: PublishOutcome
    exitCode?: number
}

/**
 * Captured result of a child process run.
 */
export type CommandOutput = {
    exitCode: number
    stdout: string
    stderr: string
}

export type TarballContents = Awaited<ReturnType<typeof readTarballContents>>

const toFlagName = (flag: string) => flag.split(FLAG_VALUE_SEPARATOR)[0] ?? flag

const resolvePublishMode = (argv: readonly string[]) => {
    if (argv.includes(FLAG_CHECK)) {
        return 'check' as const
    }
    if (argv.includes(FLAG_PUBLISH)) {
        return 'publish' as const
    }

    return 'dry-run' as const
}

/**
 * Validates CLI arguments and returns the publish options. Defaults to a dry-run; `--publish` (which requires `--git-tag`) is the only way
 * to publish. Throws with a Korean message on invalid input.
 */
export const parsePublishArgs = (argv: readonly string[]) => {
    const positional = argv.find((arg) => !arg.startsWith('--'))
    if (positional !== undefined) {
        throw new Error(`위치 인자는 받지 않습니다: ${positional}. 태그는 --git-tag=v<버전> 처럼 = 로 붙여 적습니다.`)
    }

    const unknownFlag = argv.find((flag) => !KNOWN_FLAGS.includes(flag) && !flag.startsWith(GIT_TAG_FLAG_PREFIX))
    if (unknownFlag !== undefined) {
        throw new Error(`알 수 없는 옵션입니다: ${toFlagName(unknownFlag)}`)
    }

    const gitTags = argv.filter((flag) => flag.startsWith(GIT_TAG_FLAG_PREFIX)).map((flag) => flag.slice(GIT_TAG_FLAG_PREFIX.length))
    if (gitTags.length > 1) {
        throw new Error('--git-tag 는 한 번만 지정할 수 있습니다.')
    }
    const gitTag = gitTags.at(0)
    if (gitTag === '') {
        throw new Error('--git-tag 에 값이 필요합니다. --git-tag=v<버전> 처럼 적습니다.')
    }

    const shouldProvenance = argv.includes(FLAG_PROVENANCE)
    if (argv.includes(FLAG_CHECK) && argv.includes(FLAG_PUBLISH)) {
        throw new Error('--check 와 --publish 는 함께 쓸 수 없습니다.')
    }
    if (shouldProvenance && !argv.includes(FLAG_PUBLISH)) {
        throw new Error('--provenance 는 --publish 와 함께만 씁니다.')
    }
    if (argv.includes(FLAG_PUBLISH) && gitTag === undefined) {
        throw new Error('--publish 에는 --git-tag=v<버전> 이 필요합니다. 게시는 버전 태그에서만 합니다.')
    }

    return { mode: resolvePublishMode(argv), gitTag, shouldProvenance }
}

/**
 * Returns the version named by a release tag (`v` followed by a strict SemVer, prerelease allowed, build metadata not allowed).
 */
export const parseReleaseTag = (tag: string) => {
    const version = tag.startsWith(RELEASE_TAG_PREFIX) ? tag.slice(RELEASE_TAG_PREFIX.length) : ''
    if (!parseSemver(version)) {
        throw new Error(`버전 태그는 v<SemVer> 형식이어야 합니다(예: v0.2.0, v1.0.0-rc.1): ${tag}`)
    }

    return version
}

/**
 * Returns the version to publish after checking that every lockstep manifest has it: the tag version when given, otherwise the shared
 * version of the manifests. Throws when a manifest differs or the version is not SemVer.
 */
export const resolveReleaseVersion = (manifests: readonly Pick<WorkspacePackage, 'name' | 'version'>[], tagVersion?: string) => {
    const [first] = manifests
    if (!first) {
        throw new Error('버전을 확인할 package.json 이 없습니다.')
    }

    const version = tagVersion ?? first.version
    const mismatched = manifests.filter((manifest) => manifest.version !== version)
    if (mismatched.length > 0) {
        const listed = (tagVersion === undefined ? manifests : mismatched).map((manifest) => `${manifest.name}@${manifest.version}`).join(', ')
        throw new Error(
            tagVersion === undefined
                ? `package.json 버전이 서로 다릅니다(lockstep 아님): ${listed}`
                : `태그 버전 ${tagVersion} 과 다른 package.json 이 있습니다: ${listed}`,
        )
    }
    if (!parseSemver(version)) {
        throw new Error(`버전이 SemVer 형식이 아닙니다: ${version}`)
    }

    return version
}

/**
 * Orders packages so a package is published only after the packages it depends on ({@link toPackStages}, one package at a time).
 */
export const toPublishOrder = <Manifest extends Pick<PackManifest, 'name' | 'dependencyNames'>>(manifests: readonly Manifest[]) =>
    toPackStages(manifests).flat()

/**
 * Returns the npm dist-tag of a version: `next` for a prerelease, `latest` otherwise.
 */
export const toDistTag = (version: string) => {
    const parsed = parseSemver(version)
    if (!parsed) {
        throw new Error(`버전이 SemVer 형식이 아닙니다: ${version}`)
    }

    return parsed.prerelease.length > 0 ? PRERELEASE_DIST_TAG : LATEST_DIST_TAG
}

/**
 * Builds the `npm view` command that prints the version when `<name>@<version>` is already on the registry.
 */
export const toLookupCommand = (name: string, version: string) => [NPM_COMMAND, 'view', `${name}@${version}`, 'version']

/**
 * Classifies an `npm view <name>@<version> version` run: `published` when it printed the version, `missing` when npm failed with E404
 * (the version or the whole package is absent), `unknown` for anything else such as a network error.
 */
export const toRegistryState = ({ exitCode, stdout, stderr }: CommandOutput, version: string) => {
    if (exitCode === EXIT_SUCCESS && stdout.trim() === version) {
        return 'published' as const
    }
    if (exitCode !== EXIT_SUCCESS && NPM_NOT_FOUND_PATTERN.test(stderr)) {
        return 'missing' as const
    }

    return 'unknown' as const
}

/**
 * Builds the `npm publish` command for one tarball. `--tag` is added only for a non-`latest` dist-tag so npm keeps refusing to move
 * `latest` below an already published higher version. `--dry-run` is added unless publishing.
 */
export const toPublishCommand = ({
    tarballSpec,
    distTag,
    shouldPublish,
    shouldProvenance,
}: {
    tarballSpec: string
    distTag: ReturnType<typeof toDistTag>
    shouldPublish: boolean
    shouldProvenance: boolean
}) => [
    NPM_COMMAND,
    'publish',
    tarballSpec,
    '--access',
    PUBLISH_ACCESS,
    ...(distTag === LATEST_DIST_TAG ? [] : ['--tag', distTag]),
    ...(shouldProvenance ? [FLAG_PROVENANCE] : []),
    ...(shouldPublish ? [] : ['--dry-run']),
]

const collectExportTargets = (exportsField: unknown): string[] => {
    if (typeof exportsField === 'string') {
        return [exportsField]
    }

    return isRecord(exportsField) ? Object.values(exportsField).flatMap(collectExportTargets) : []
}

/**
 * Lists the paths a packed package must contain: `LICENSE`, `README.md`, every `files` entry and every `exports` target. Wildcard
 * patterns are skipped because they do not name one path.
 */
export const toRequiredPaths = (manifest: Record<string, unknown>) => [
    ...new Set(
        [...REQUIRED_ROOT_FILES, ...(isStringArray(manifest.files) ? manifest.files : []), ...collectExportTargets(manifest.exports)]
            .filter((requiredPath) => !requiredPath.includes(WILDCARD))
            .map((requiredPath) => path.posix.normalize(requiredPath)),
    ),
]

/**
 * Reads a gzipped package tarball: its file paths relative to the `package/` root and its parsed `package.json` (undefined when absent
 * or not an object).
 */
export const readTarballContents = async (bytes: Uint8Array) => {
    const files = await new Bun.Archive(bytes).files()
    const manifestFile = files.get(TARBALL_MANIFEST_ENTRY)
    const manifest: unknown = manifestFile === undefined ? undefined : JSON.parse(await manifestFile.text())

    return {
        entryPaths: [...files.keys()].filter((entry) => entry.startsWith(TARBALL_ROOT)).map((entry) => entry.slice(TARBALL_ROOT.length)),
        manifest: isRecord(manifest) ? manifest : undefined,
    }
}

/**
 * Lists what blocks publishing a tarball: a missing manifest, a name or version other than expected, `private`, `workspace:` ranges
 * left in dependency fields, and required paths ({@link toRequiredPaths}) absent from the tarball.
 */
export const findTarballBlockers = ({ name, version, entryPaths, manifest }: TarballContents & Pick<WorkspacePackage, 'name' | 'version'>) => {
    if (manifest === undefined) {
        return [`${name}: tarball 에 package.json 이 없습니다.`]
    }

    const workspaceRanges = DEPENDENCY_FIELDS.flatMap((field) => {
        const dependencies = manifest[field]
        return isStringRecord(dependencies)
            ? Object.entries(dependencies)
                  .filter(([, range]) => range.startsWith(WORKSPACE_PROTOCOL))
                  .map(([dependency, range]) => `${field}.${dependency}=${range}`)
            : []
    })
    const missingPaths = toRequiredPaths(manifest).filter(
        (requiredPath) => !entryPaths.some((entryPath) => entryPath === requiredPath || entryPath.startsWith(`${requiredPath}/`)),
    )

    return [
        ...(manifest.name === name && manifest.version === version
            ? []
            : [`${name}: tarball 의 package.json 이 ${String(manifest.name)}@${String(manifest.version)} 입니다(기대: ${name}@${version}).`]),
        ...(manifest.private === true ? [`${name}: tarball 의 package.json 에 private 이 있습니다.`] : []),
        ...(workspaceRanges.length > 0 ? [`${name}: workspace: 범위가 남아 있습니다: ${workspaceRanges.join(', ')}`] : []),
        ...(missingPaths.length > 0 ? [`${name}: tarball 에 필요한 파일이 없습니다: ${missingPaths.join(', ')}`] : []),
    ]
}

/**
 * Lists what the changelog says about the version about to be published: a missing version section and unreleased entries that would
 * ship with it. These are notices and do not block publishing.
 */
export const findChangelogNotices = (changelog: string, version: string) => [
    ...(changelog.split('\n').some((line) => line.startsWith(`${RELEASE_HEADING_PREFIX}${version}]`))
        ? []
        : [`${CHANGELOG_FILE} 에 ${version} 섹션이 없습니다.`]),
    ...(extractUnreleasedBody(changelog) === ''
        ? []
        : [`${CHANGELOG_FILE} 의 [Unreleased] 에 버전으로 옮기지 않은 변경이 있습니다. 지금 게시하면 그 변경이 ${version} 에 실립니다.`]),
]

/**
 * Tells whether any package failed or was not run.
 */
export const hasPublishFailure = (results: readonly PublishResult[]) =>
    results.some(({ outcome }) => FAILED_OUTCOMES.some((failedOutcome) => failedOutcome === outcome))

/**
 * Formats the Markdown summary written to the console and to `GITHUB_STEP_SUMMARY`: mode, tag, version, dist-tag, one table row per
 * package and the changelog notices.
 */
export const formatPublishSummary = ({
    mode,
    gitTag,
    version,
    distTag,
    results,
    notices,
}: Pick<PublishOptions, 'mode' | 'gitTag'> & {
    version: string
    distTag: ReturnType<typeof toDistTag>
    results: readonly PublishResult[]
    notices: readonly string[]
}) =>
    [
        `## npm ${MODE_LABELS[mode]}`,
        '',
        `- 태그: ${gitTag === undefined ? '없음' : `\`${gitTag}\``}`,
        `- 버전: \`${version}\`, dist-tag: \`${distTag}\``,
        '',
        '| 패키지 | 결과 |',
        '| --- | --- |',
        ...results.map(
            ({ name, outcome, exitCode }) =>
                `| \`${name}@${version}\` | ${OUTCOME_LABELS[outcome]}${exitCode === undefined ? '' : ` (exit ${exitCode})`} |`,
        ),
        ...(notices.length > 0 ? ['', ...notices.map((notice) => `- 주의: ${notice}`)] : []),
    ].join('\n')

const runCaptured = async (command: readonly string[]) => {
    const child = Bun.spawn([...command], { cwd: ROOT_DIR, stdin: 'ignore', stdout: 'pipe', stderr: 'pipe' })
    const [exitCode, stdout, stderr] = await Promise.all([child.exited, new Response(child.stdout).text(), new Response(child.stderr).text()])

    return { exitCode, stdout, stderr }
}

const runInherited = (command: readonly string[]) =>
    Bun.spawn([...command], { cwd: ROOT_DIR, stdin: 'ignore', stdout: 'inherit', stderr: 'inherit' }).exited

const DEFAULT_COMMAND_RUNNERS = { runCaptured, runInherited }

/**
 * Child process runners of {@link publishTarballs}: `runCaptured` returns the output of a command and `runInherited` streams it and returns
 * the exit code.
 */
export type CommandRunners = typeof DEFAULT_COMMAND_RUNNERS

/**
 * Goes through the tarballs in the given order: skips a version already on the registry ({@link toRegistryState}), otherwise runs
 * `npm publish` on the tarball, with `--dry-run` unless the mode is `publish`. A dry-run goes through every tarball; a real publish stops at
 * the first failure and marks the remaining tarballs `not-run` without running anything for them.
 */
export const publishTarballs = async ({
    tarballs,
    version,
    mode,
    shouldProvenance,
    runners = DEFAULT_COMMAND_RUNNERS,
}: {
    tarballs: readonly { name: string; tarballSpec: string }[]
    version: string
    mode: Exclude<PublishOptions['mode'], 'check'>
    shouldProvenance: boolean
    runners?: CommandRunners
}) => {
    const shouldPublish = mode === 'publish'
    const distTag = toDistTag(version)

    return tarballs.reduce<Promise<PublishResult[]>>(async (pending, { name, tarballSpec }, index) => {
        const finished = await pending
        if (shouldPublish && hasPublishFailure(finished)) {
            return [...finished, { name, outcome: 'not-run' }]
        }

        console.log(`\n[${index + 1}/${tarballs.length}] ${name}@${version}`)
        const lookupCommand = toLookupCommand(name, version)
        console.log(`$ ${lookupCommand.join(' ')}`)
        const lookup = await runners.runCaptured(lookupCommand)
        const registryState = toRegistryState(lookup, version)

        if (registryState === 'published') {
            console.log('이미 게시된 버전입니다. 건너뜁니다.')
            return [...finished, { name, outcome: 'skipped' }]
        }
        if (registryState === 'unknown') {
            console.log(`${lookup.stdout}${lookup.stderr}`.trim())
            return [...finished, { name, outcome: 'lookup-failed' }]
        }

        const publishCommand = toPublishCommand({ tarballSpec, distTag, shouldPublish, shouldProvenance })
        console.log(`레지스트리에 없는 버전입니다.\n$ ${publishCommand.join(' ')}`)
        const exitCode = await runners.runInherited(publishCommand)
        if (exitCode !== EXIT_SUCCESS) {
            return [...finished, { name, outcome: 'publish-failed', exitCode }]
        }

        return [...finished, { name, outcome: shouldPublish ? 'published' : 'dry-run' }]
    }, Promise.resolve([]))
}

const readPublishTarballs = async (names: readonly string[], version: string) =>
    Promise.all(
        names.map(async (name) => {
            const filePath = path.join(PACK_OUTPUT_DIR, toTarballFileName(name, version))
            const tarballSpec = `./${path.relative(ROOT_DIR, filePath)}`
            const file = Bun.file(filePath)
            if (!(await file.exists())) {
                return { name, tarballSpec, blockers: [`${name}: tarball 이 없습니다: ${tarballSpec}`] }
            }

            return { name, tarballSpec, blockers: findTarballBlockers({ name, version, ...(await readTarballContents(await file.bytes())) }) }
        }),
    )

/**
 * Runs the publish flow: checks the tag and the lockstep versions, then (unless `--check`) checks the packed tarballs in `dist/packages`
 * and publishes them in dependency order with {@link publishTarballs}. Defaults to a dry-run. The summary is also appended to
 * `GITHUB_STEP_SUMMARY` when that variable is set. Credentials are left to npm; this function never reads them.
 */
export const runPublish = async (argv: readonly string[]) => {
    const options = parsePublishArgs(argv)
    const tagVersion = options.gitTag === undefined ? undefined : parseReleaseTag(options.gitTag)
    const [workspacePackages, packManifests, changelog] = await Promise.all([
        loadWorkspacePackages(),
        readPackManifests(),
        readFile(path.join(ROOT_DIR, CHANGELOG_FILE), 'utf8'),
    ])

    const version = resolveReleaseVersion(workspacePackages, tagVersion)
    const distTag = toDistTag(version)
    const order = toPublishOrder(packManifests).map(({ name }) => name)
    const notices = findChangelogNotices(changelog, version)

    console.log(`모드: ${MODE_LABELS[options.mode]}`)
    console.log(`태그: ${options.gitTag ?? '없음'}`)
    console.log(`버전: ${version} (lockstep ${workspacePackages.length}개 package.json 일치), dist-tag: ${distTag}`)
    console.log(`순서: ${order.join(' -> ')}`)
    notices.forEach((notice) => console.log(`주의: ${notice}`))

    if (options.mode === 'check') {
        console.log('\n점검을 통과했습니다.')
        return []
    }

    const tarballs = await readPublishTarballs(order, version)
    const tarballBlockers = tarballs.flatMap(({ blockers }) => blockers)
    if (tarballBlockers.length > 0) {
        throw new Error(
            `tarball 점검에서 막혔습니다. bun run pack:packages 로 다시 묶으세요.\n${tarballBlockers.map((blocker) => `  - ${blocker}`).join('\n')}`,
        )
    }

    const results = await publishTarballs({ tarballs, version, mode: options.mode, shouldProvenance: options.shouldProvenance })

    const summary = formatPublishSummary({ mode: options.mode, gitTag: options.gitTag, version, distTag, results, notices })
    console.log(`\n${summary}`)

    const stepSummaryPath = process.env[STEP_SUMMARY_ENV]
    if (stepSummaryPath) {
        await appendFile(stepSummaryPath, `${summary}\n`, 'utf8')
    }

    if (hasPublishFailure(results) && options.mode === 'publish') {
        console.log(
            `\n이미 게시한 패키지는 같은 버전으로 다시 올릴 수 없습니다. 토큰 · 네트워크처럼 코드 밖의 원인이면 고친 뒤 같은 태그의 Release 를 다시 실행합니다(이미 게시된 패키지는 건너뜀). 코드를 고쳐야 하면 새 버전과 새 태그가 필요합니다(${PROCEDURE_DOCUMENT}).`,
        )
    }

    return results
}

if (import.meta.main) {
    try {
        const results = await runPublish(process.argv.slice(2))
        if (hasPublishFailure(results)) {
            process.exitCode = 1
        }
    } catch (error: unknown) {
        console.error(error instanceof Error ? error.message : String(error))
        console.error(`\n${USAGE}`)
        process.exitCode = 1
    }
}
