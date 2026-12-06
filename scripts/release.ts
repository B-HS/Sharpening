import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { isRecord } from './lib/is-record'

const CURRENT_FILE = fileURLToPath(import.meta.url)
const ROOT_DIR = path.resolve(path.dirname(CURRENT_FILE), '..')

const WORKSPACE_DIRS = ['packages', 'apps'] as const
const PACK_WORKSPACE_DIR = 'packages'
const CHANGELOG_FILE = 'CHANGELOG.md'
const UNRELEASED_HEADING = '## [Unreleased]'
const RELEASE_HEADING_PREFIX = '## ['
const BUMP_KINDS = ['patch', 'minor', 'major'] as const
const FLAG_APPLY = '--apply'
const FLAG_PACK = '--pack'
const FLAG_PUBLISH = '--publish'
const DATE_FLAG_PREFIX = '--date='
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const VERSION_FIELD_PATTERN = /("version"\s*:\s*")([^"]*)(")/
const NUMERIC_IDENTIFIER_PATTERN = /^\d+$/
const SEMVER_PATTERN =
    /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?$/
const PUBLISH_GUIDE =
    '게시는 버전 커밋을 푸시해 CI 가 통과한 뒤 v<버전> 태그를 푸시하면 GitHub Actions 의 Release 워크플로가 한다(docs/memory/npm-publishing.md).'

const USAGE = [
    '사용법: bun run scripts/release.ts <patch|minor|major|x.y.z> [--apply] [--pack] [--date=YYYY-MM-DD]',
    '  기본은 dry-run 이며 변경 예정 내용만 출력한다. --apply 일 때만 package.json 과 CHANGELOG.md 를 쓴다.',
    '  --pack 은 packages/* 에서 bun pm pack --dry-run 을 실행해 배포 파일 목록을 보여 준다(파일을 쓰지 않는다).',
    `  이 스크립트는 npm 에 게시하지 않고 git 태그도 만들지 않는다. ${PUBLISH_GUIDE}`,
].join('\n')

type Semver = {
    major: number
    minor: number
    patch: number
    prerelease: readonly string[]
}

type BumpKind = (typeof BUMP_KINDS)[number]

export type WorkspacePackage = {
    manifestPath: string
    name: string
    version: string
    source: string
}

const isBumpKind = (value: string): value is BumpKind => BUMP_KINDS.some((kind) => kind === value)

/**
 * Parses a strict SemVer 2.0.0 string (build metadata is not supported). Returns undefined when the text is not valid.
 */
export const parseSemver = (text: string) => {
    const match = SEMVER_PATTERN.exec(text)
    if (!match) {
        return undefined
    }

    const [, major, minor, patch, prerelease] = match

    return {
        major: Number(major),
        minor: Number(minor),
        patch: Number(patch),
        prerelease: prerelease ? prerelease.split('.') : [],
    }
}

/**
 * Formats a parsed SemVer back into its canonical string.
 */
export const formatSemver = (version: Semver) => {
    const core = `${version.major}.${version.minor}.${version.patch}`

    return version.prerelease.length > 0 ? `${core}-${version.prerelease.join('.')}` : core
}

const comparePrereleaseIdentifier = (left: string, right: string) => {
    const isLeftNumeric = NUMERIC_IDENTIFIER_PATTERN.test(left)
    const isRightNumeric = NUMERIC_IDENTIFIER_PATTERN.test(right)

    if (isLeftNumeric && isRightNumeric) {
        return Math.sign(Number(left) - Number(right))
    }
    if (isLeftNumeric) {
        return -1
    }
    if (isRightNumeric) {
        return 1
    }
    if (left === right) {
        return 0
    }

    return left < right ? -1 : 1
}

/**
 * Compares two SemVer values following SemVer 2.0.0 precedence rules. Returns -1, 0 or 1.
 */
export const compareSemver = (left: Semver, right: Semver) => {
    const coreDiff = Math.sign(left.major - right.major) || Math.sign(left.minor - right.minor) || Math.sign(left.patch - right.patch)
    if (coreDiff !== 0) {
        return coreDiff
    }
    if (left.prerelease.length === 0 && right.prerelease.length === 0) {
        return 0
    }
    if (left.prerelease.length === 0) {
        return 1
    }
    if (right.prerelease.length === 0) {
        return -1
    }

    const sharedLength = Math.min(left.prerelease.length, right.prerelease.length)
    for (let index = 0; index < sharedLength; index += 1) {
        const identifierDiff = comparePrereleaseIdentifier(left.prerelease[index] ?? '', right.prerelease[index] ?? '')
        if (identifierDiff !== 0) {
            return identifierDiff
        }
    }

    return Math.sign(left.prerelease.length - right.prerelease.length)
}

/**
 * Increments a stable SemVer by patch, minor or major.
 */
export const bumpSemver = (version: Semver, kind: BumpKind) => {
    if (kind === 'major') {
        return { major: version.major + 1, minor: 0, patch: 0, prerelease: [] }
    }
    if (kind === 'minor') {
        return { major: version.major, minor: version.minor + 1, patch: 0, prerelease: [] }
    }

    return { major: version.major, minor: version.minor, patch: version.patch + 1, prerelease: [] }
}

/**
 * Resolves the next version from the current version and a specifier (patch, minor, major or an exact greater version).
 */
export const resolveNextVersion = (currentVersion: string, specifier: string) => {
    const current = parseSemver(currentVersion)
    if (!current) {
        throw new Error(`현재 버전이 SemVer 형식이 아닙니다: ${currentVersion}`)
    }

    if (isBumpKind(specifier)) {
        if (current.prerelease.length > 0) {
            throw new Error(`프리릴리스 버전(${currentVersion})에서는 ${specifier} 증가를 쓸 수 없습니다. 정확한 버전을 지정하세요.`)
        }

        return formatSemver(bumpSemver(current, specifier))
    }

    const next = parseSemver(specifier)
    if (!next) {
        throw new Error(`버전 인자가 patch, minor, major 또는 SemVer(x.y.z) 형식이 아닙니다: ${specifier}`)
    }
    if (compareSemver(next, current) <= 0) {
        throw new Error(`새 버전(${specifier})은 현재 버전(${currentVersion})보다 커야 합니다.`)
    }

    return formatSemver(next)
}

const isValidDate = (date: string) => {
    if (!DATE_PATTERN.test(date)) {
        return false
    }
    const parsed = new Date(`${date}T00:00:00Z`)

    return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date
}

/**
 * Validates CLI arguments immediately and returns structured release options. Throws with a Korean message on invalid input.
 */
export const parseReleaseArgs = (argv: readonly string[]) => {
    const positionals = argv.filter((arg) => !arg.startsWith('--'))
    const flags = argv.filter((arg) => arg.startsWith('--'))

    if (flags.includes(FLAG_PUBLISH)) {
        throw new Error(`release 는 --publish 를 받지 않습니다. ${PUBLISH_GUIDE}`)
    }

    const unknownFlag = flags.find((flag) => flag !== FLAG_APPLY && flag !== FLAG_PACK && !flag.startsWith(DATE_FLAG_PREFIX))
    if (unknownFlag) {
        throw new Error(`알 수 없는 옵션입니다: ${unknownFlag}`)
    }

    const [specifier, ...extraPositionals] = positionals
    if (!specifier || extraPositionals.length > 0) {
        throw new Error('버전 인자는 정확히 하나여야 합니다(patch, minor, major 또는 x.y.z).')
    }
    if (!isBumpKind(specifier) && !parseSemver(specifier)) {
        throw new Error(`버전 인자가 patch, minor, major 또는 SemVer(x.y.z) 형식이 아닙니다: ${specifier}`)
    }

    const dateFlags = flags.filter((flag) => flag.startsWith(DATE_FLAG_PREFIX))
    if (dateFlags.length > 1) {
        throw new Error('--date 는 한 번만 지정할 수 있습니다.')
    }
    const date = dateFlags.at(0)?.slice(DATE_FLAG_PREFIX.length)
    if (date !== undefined && !isValidDate(date)) {
        throw new Error(`--date 는 실제 존재하는 YYYY-MM-DD 날짜여야 합니다: ${date}`)
    }

    return {
        specifier,
        shouldApply: flags.includes(FLAG_APPLY),
        shouldPack: flags.includes(FLAG_PACK),
        date,
    }
}

const locateUnreleasedSection = (changelog: string) => {
    const lines = changelog.split('\n')
    const unreleasedIndex = lines.findIndex((line) => line.trim() === UNRELEASED_HEADING)
    if (unreleasedIndex === -1) {
        return undefined
    }

    const nextHeadingOffset = lines.slice(unreleasedIndex + 1).findIndex((line) => line.startsWith(RELEASE_HEADING_PREFIX))
    const sectionEnd = nextHeadingOffset === -1 ? lines.length : unreleasedIndex + 1 + nextHeadingOffset
    const body = lines
        .slice(unreleasedIndex + 1, sectionEnd)
        .join('\n')
        .trim()

    return { lines, unreleasedIndex, sectionEnd, body }
}

/**
 * Moves the content of the Unreleased section into a new dated version section (Keep a Changelog) and leaves Unreleased empty.
 */
export const insertReleaseSection = (changelog: string, version: string, date: string) => {
    if (!parseSemver(version)) {
        throw new Error(`버전이 SemVer 형식이 아닙니다: ${version}`)
    }
    if (!isValidDate(date)) {
        throw new Error(`날짜가 YYYY-MM-DD 형식이 아닙니다: ${date}`)
    }

    const section = locateUnreleasedSection(changelog)
    if (!section) {
        throw new Error(`CHANGELOG 에 '${UNRELEASED_HEADING}' 섹션이 없습니다.`)
    }
    const { lines, unreleasedIndex, sectionEnd, body } = section

    const versionHeadingPrefix = `${RELEASE_HEADING_PREFIX}${version}]`
    if (lines.some((line) => line.startsWith(versionHeadingPrefix))) {
        throw new Error(`CHANGELOG 에 이미 ${version} 섹션이 있습니다.`)
    }

    if (body === '') {
        throw new Error('Unreleased 섹션이 비어 있습니다. 릴리스 전에 변경 내용을 CHANGELOG.md 에 기록하세요.')
    }

    const head = lines.slice(0, unreleasedIndex).join('\n')
    const tail = lines.slice(sectionEnd).join('\n').trim()
    const sections = [head.trimEnd(), UNRELEASED_HEADING, `${versionHeadingPrefix} - ${date}\n\n${body}`, tail].filter((part) => part !== '')

    return `${sections.join('\n\n')}\n`
}

/**
 * Returns the body of the Unreleased section so it can be previewed before applying a release.
 */
export const extractUnreleasedBody = (changelog: string) => locateUnreleasedSection(changelog)?.body ?? ''

/**
 * Replaces the top-level version field of a package.json source text while keeping the rest of the file byte-for-byte.
 */
export const replaceManifestVersion = (source: string, version: string) => {
    if (!VERSION_FIELD_PATTERN.test(source)) {
        throw new Error('package.json 에서 version 필드를 찾지 못했습니다.')
    }

    const replaced = source.replace(VERSION_FIELD_PATTERN, `$1${version}$3`)
    const parsed: unknown = JSON.parse(replaced)
    if (!isRecord(parsed) || parsed.version !== version) {
        throw new Error('package.json 최상위 version 교체를 확인하지 못했습니다.')
    }

    return replaced
}

/**
 * Reads the name and version of a package.json source text.
 */
export const readManifestIdentity = (source: string) => {
    const parsed: unknown = JSON.parse(source)
    if (!isRecord(parsed) || typeof parsed.name !== 'string' || typeof parsed.version !== 'string') {
        throw new Error('package.json 에 문자열 name 과 version 이 필요합니다.')
    }

    return { name: parsed.name, version: parsed.version }
}

const compareVersionText = (left: string, right: string) => {
    const parsedLeft = parseSemver(left)
    const parsedRight = parseSemver(right)
    if (!parsedLeft || !parsedRight) {
        throw new Error(`SemVer 형식이 아닌 버전이 있습니다: ${parsedLeft ? right : left}`)
    }

    return compareSemver(parsedLeft, parsedRight)
}

/**
 * Builds the full lockstep release plan (next version, rewritten manifests, rewritten changelog) without touching the filesystem.
 */
export const planRelease = (packages: readonly WorkspacePackage[], changelog: string, specifier: string, date: string) => {
    const [first] = packages
    if (!first) {
        throw new Error('릴리스 대상 package.json 이 없습니다.')
    }

    const isExactVersion = !isBumpKind(specifier)
    const mismatched = packages.filter((pkg) => pkg.version !== first.version)
    if (mismatched.length > 0 && !isExactVersion) {
        const detail = mismatched.map((pkg) => `${pkg.name}@${pkg.version}`).join(', ')
        throw new Error(
            `패키지 버전이 lockstep 상태가 아닙니다(${first.name}@${first.version} 기준, 불일치: ${detail}). 정확한 버전을 지정해 통일하세요.`,
        )
    }

    const baseVersion =
        mismatched.length > 0
            ? packages.map((pkg) => pkg.version).reduce((highest, version) => (compareVersionText(version, highest) > 0 ? version : highest))
            : first.version
    const nextVersion = resolveNextVersion(baseVersion, specifier)

    return {
        currentVersion: baseVersion,
        nextVersion,
        nextChangelog: insertReleaseSection(changelog, nextVersion, date),
        nextManifests: packages.map((pkg) => ({ manifestPath: pkg.manifestPath, source: replaceManifestVersion(pkg.source, nextVersion) })),
    }
}

const toDisplayPath = (target: string) => path.relative(ROOT_DIR, target) || '.'

const readOptionalFile = async (filePath: string) => {
    try {
        return await readFile(filePath, 'utf8')
    } catch (error: unknown) {
        if (isRecord(error) && error.code === 'ENOENT') {
            return undefined
        }
        throw error
    }
}

/**
 * Reads the lockstep manifests (root, `packages/*` and `apps/*`) with their name, version and source text.
 */
export const loadWorkspacePackages = async () => {
    const manifestPaths = [
        path.join(ROOT_DIR, 'package.json'),
        ...(
            await Promise.all(
                WORKSPACE_DIRS.map(async (dir) => {
                    const entries = await readdir(path.join(ROOT_DIR, dir), { withFileTypes: true })

                    return entries
                        .filter((entry) => entry.isDirectory())
                        .map((entry) => path.join(ROOT_DIR, dir, entry.name, 'package.json'))
                        .sort()
                }),
            )
        ).flat(),
    ]

    const loaded = await Promise.all(
        manifestPaths.map(async (manifestPath) => {
            const source = await readOptionalFile(manifestPath)
            if (source === undefined) {
                return undefined
            }
            const identity = readManifestIdentity(source)

            return { manifestPath, source, ...identity }
        }),
    )

    return loaded.filter((pkg) => pkg !== undefined)
}

const runPackDryRun = (packageDir: string) => {
    const result = Bun.spawnSync(['bun', 'pm', 'pack', '--dry-run', '--ignore-scripts'], { cwd: packageDir, stdout: 'pipe', stderr: 'pipe' })

    return {
        isSuccess: result.exitCode === 0,
        output: `${result.stdout.toString()}${result.stderr.toString()}`.trim(),
    }
}

const runPackChecks = async (packages: readonly WorkspacePackage[]) => {
    const packDir = path.join(ROOT_DIR, PACK_WORKSPACE_DIR)
    const targets = packages.filter((pkg) => path.dirname(pkg.manifestPath).startsWith(`${packDir}${path.sep}`))
    const results = targets.map((pkg) => ({ pkg, ...runPackDryRun(path.dirname(pkg.manifestPath)) }))

    results.forEach(({ pkg, output }) => {
        console.log(`\n[pack dry-run] ${pkg.name}\n${output}`)
    })

    const failed = results.filter((result) => !result.isSuccess)
    if (failed.length > 0) {
        throw new Error(`pack dry-run 실패: ${failed.map((result) => result.pkg.name).join(', ')}`)
    }
}

/**
 * Formats the calendar date of an instant as YYYY-MM-DD in the given IANA time zone, or in the local time zone when omitted.
 */
export const formatCalendarDate = (instant: Date, timeZone?: string) =>
    new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(instant)

/**
 * Runs the release flow. Defaults to a dry-run and writes files only when --apply is given.
 */
export const runRelease = async (argv: readonly string[]) => {
    const options = parseReleaseArgs(argv)
    const date = options.date ?? formatCalendarDate(new Date())
    const changelogPath = path.join(ROOT_DIR, CHANGELOG_FILE)

    const [packages, changelog] = await Promise.all([loadWorkspacePackages(), readFile(changelogPath, 'utf8')])
    const plan = planRelease(packages, changelog, options.specifier, date)

    console.log(`모드: ${options.shouldApply ? 'apply (파일을 씁니다)' : 'dry-run (파일을 쓰지 않습니다)'}`)
    console.log(`버전: ${plan.currentVersion} -> ${plan.nextVersion} (lockstep ${packages.length}개 package.json)`)
    plan.nextManifests.forEach(({ manifestPath }) => console.log(`  - ${toDisplayPath(manifestPath)}`))
    console.log(`\n${CHANGELOG_FILE} 에 추가될 섹션: ## [${plan.nextVersion}] - ${date}\n\n${extractUnreleasedBody(changelog)}`)

    if (options.shouldPack) {
        await runPackChecks(packages)
    }

    if (!options.shouldApply) {
        console.log('\n--apply 를 붙이면 위 내용을 실제로 씁니다.')
        return plan
    }

    await Promise.all([
        ...plan.nextManifests.map(({ manifestPath, source }) => writeFile(manifestPath, source, 'utf8')),
        writeFile(changelogPath, plan.nextChangelog, 'utf8'),
    ])
    console.log(
        `\n${plan.nextVersion} 릴리스를 반영했습니다. tokens:build · components:build 와 전 게이트를 다시 실행하고 커밋 · 푸시하세요. ${PUBLISH_GUIDE.replace('<버전>', plan.nextVersion)}`,
    )

    return plan
}

if (import.meta.main) {
    try {
        await runRelease(process.argv.slice(2))
    } catch (error: unknown) {
        console.error(error instanceof Error ? error.message : String(error))
        console.error(`\n${USAGE}`)
        process.exitCode = 1
    }
}
