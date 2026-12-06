import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { crc32, deflateRawSync } from 'node:zlib'
import { isRecord } from './lib/is-record'
import { isStringArray } from './lib/json-guards'
import { formatByteSize } from './pack-packages'
import { parseSemver, readManifestIdentity } from './release'

const ROOT_DIR = path.resolve(import.meta.dir, '..')
const DISTRIBUTION_DIR_NAME = 'distribution'
const SOURCE_SKILLS_DIR_NAME = 'skills'
const SITE_TEMPLATE_DIR_NAME = 'site'
const SKILLS_CONFIG_FILE_NAME = 'skills.json'
const SKILLS_CONFIG_LABEL = `${DISTRIBUTION_DIR_NAME}/${SOURCE_SKILLS_DIR_NAME}/${SKILLS_CONFIG_FILE_NAME}`
const ROOT_MANIFEST_FILE_NAME = 'package.json'
const INSTALLER_FILE_NAME = 'install.sh'
const SITE_INDEX_FILE_NAME = 'index.html'
const SKILL_FILE_NAME = 'SKILL.md'
const REFERENCES_DIR_NAME = 'references'
const BUNDLE_SKILLS_DIR_NAME = 'skills'
const OUTPUT_DIR_SEGMENTS = ['dist', 'skills-site'] as const
const BUNDLE_NAME = 'sharpening-skills'
const MANIFEST_FORMAT = 1
const ZIP_FILE_NAME = `${BUNDLE_NAME}.zip`
const CHECKSUM_FILE_NAME = `${ZIP_FILE_NAME}.sha256`
const MANIFEST_TEXT_FILE_NAME = 'manifest.txt'
const MANIFEST_JSON_FILE_NAME = 'manifest.json'
const SITE_FILE_NAMES = [
    SITE_INDEX_FILE_NAME,
    INSTALLER_FILE_NAME,
    MANIFEST_JSON_FILE_NAME,
    MANIFEST_TEXT_FILE_NAME,
    ZIP_FILE_NAME,
    CHECKSUM_FILE_NAME,
]
const DEFAULT_BASE_URL = 'https://b-hs.github.io/Sharpening/'
const INSTALL_COMMAND = `curl -fsSL ${DEFAULT_BASE_URL}${INSTALLER_FILE_NAME} | sh`
const UNKNOWN_COMMIT = 'unknown'
const COMMIT_PATTERN = /^[0-9a-f]{40}$/
const COMMIT_ENV = 'GITHUB_SHA'
const GIT_COMMIT_COMMAND = ['git', 'rev-parse', 'HEAD']
const SHORT_COMMIT_LENGTH = 7
const EXIT_SUCCESS = 0
const MISSING_FILE_CODE = 'ENOENT'
const OUT_DIR_FLAG_PREFIX = '--out-dir='
const LINE_BREAK = '\n'
const TAB = '\t'
const JSON_INDENT = 4
const CHECKSUM_SEPARATOR = '  '
const SHA256_ALGORITHM = 'sha256'
const HEX_ENCODING = 'hex'
const CONFIG_KEYS = ['skills']
const SKILL_CONFIG_KEYS = ['name', 'title', 'summary', 'references']
const SAFE_PATH_SEGMENT_PATTERN = /^[A-Za-z0-9._-]+$/
const RELATIVE_PATH_SEGMENTS = ['.', '..']
const CONTROL_CHARACTER_PATTERN = /\p{Cc}/u
const LINE_BREAK_PATTERN = /\r?\n/
const FRONTMATTER_FENCE = '---'
const FRONTMATTER_KEYS = ['description', 'name']
const FRONTMATTER_FIELD_PATTERN = /^([A-Za-z][\w-]*):(?: (.*))?$/
const SKILL_NAME_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/
const SKILL_NAME_MAX_LENGTH = 64
const DESCRIPTION_MAX_LENGTH = 1024
const DESCRIPTION_FORBIDDEN_TEXTS = [': ', '<', '>']
const YAML_INDICATOR_START_PATTERN = /^[-?:,[\]{}#&*!|>'"%@`]/
const BODY_LINE_LIMIT = 500
const TOOL_ONLY_SYNTAX_PATTERNS = [/\$ARGUMENTS/, /\$\{CLAUDE_/, /\$\d/, /!`/]
const REFERENCE_MENTION_PATTERN = /(?<![\w./-])references\/([\w./-]*[\w/-])/g
const DIRECTORY_SUFFIX = '/'
const HIDDEN_ENTRY_PREFIX = '.'
const SITE_PLACEHOLDERS = ['VERSION', 'COMMIT', 'SHA256', 'INSTALL_COMMAND', 'SKILLS'] as const
const PLACEHOLDER_PATTERN = /\{\{([A-Z0-9_]+)\}\}/g
const HTML_SPECIAL_CHARACTER_PATTERN = /[&<>"']/g
const HTML_ESCAPES = new Map([
    ['&', '&amp;'],
    ['<', '&lt;'],
    ['>', '&gt;'],
    ['"', '&quot;'],
    ["'", '&#39;'],
])
const UINT16_BYTES = 2
const UINT32_BYTES = 4
const ZIP_LOCAL_HEADER_SIGNATURE = 0x04034b50
const ZIP_CENTRAL_HEADER_SIGNATURE = 0x02014b50
const ZIP_END_RECORD_SIGNATURE = 0x06054b50
const ZIP_SPEC_VERSION = 20
const ZIP_HOST_UNIX = 3
const ZIP_HOST_SHIFT = 0x100
const ZIP_VERSION_MADE_BY = ZIP_HOST_UNIX * ZIP_HOST_SHIFT + ZIP_SPEC_VERSION
const ZIP_FLAG_UTF8 = 0x0800
const ZIP_METHOD_DEFLATE = 8
const ZIP_DOS_TIME_MIDNIGHT = 0
const ZIP_DOS_DATE_1980_01_01 = 0x21
const ZIP_UNIX_FILE_MODE = 0o100644
const ZIP_UNIX_MODE_SHIFT = 0x10000
const ZIP_EXTERNAL_ATTRIBUTES = ZIP_UNIX_FILE_MODE * ZIP_UNIX_MODE_SHIFT
const ZIP_UNUSED_FIELD = 0
const ZIP_MAX_ENTRY_COUNT = 0xffff
const ZIP_MAX_ENTRY_BYTES = 0xffffffff
const DEFLATE_LEVEL = 9

const USAGE = [
    '사용법: bun run scripts/build-skills-bundle.ts [--out-dir=<폴더>]',
    '  distribution/skills 의 사용자용 skills 와 references 문서, distribution/install.sh, distribution/site/index.html 로',
    '  GitHub Pages 에 올릴 묶음(install.sh, sharpening-skills.zip, .sha256, manifest.txt, manifest.json, index.html)을 만든다.',
    '  기본 출력 폴더는 dist/skills-site 이고 만들기 전에 이전 출력을 지운다. 검증에 하나라도 어긋나면 아무것도 만들지 않고 실패한다.',
    `  버전은 루트 package.json, 커밋은 환경 변수 ${COMMIT_ENV} 또는 git rev-parse HEAD(알 수 없으면 ${UNKNOWN_COMMIT})다.`,
].join(LINE_BREAK)

/**
 * One user-facing skill as listed in `distribution/skills/skills.json`. `references` are repository-relative file paths copied under
 * `skills/<name>/references/` in the bundle.
 */
export type BundleSkill = {
    name: string
    title: string
    summary: string
    references: readonly string[]
}

/**
 * Version and commit written into the manifests.
 */
export type BundleIdentity = {
    version: string
    commit: string
}

/**
 * SHA-256 (lowercase hex) and byte size of the published zip.
 */
export type ZipDigest = {
    sha256: string
    bytes: number
}

/**
 * One file of a zip archive: its slash-separated path inside the archive and its bytes.
 */
export type ZipEntry = {
    path: string
    data: Uint8Array
}

export type SitePlaceholder = (typeof SITE_PLACEHOLDERS)[number]

export type BuildSkillsBundleOptions = {
    rootDir?: string
    outputDir?: string
    commit?: string
}

export type SkillsBundleResult = Awaited<ReturnType<typeof buildSkillsBundle>>

type ManifestSkill = Pick<BundleSkill, 'name' | 'title' | 'summary'>

type ZipRecord = {
    name: Buffer
    compressed: Buffer
    checksum: number
    size: number
}

/**
 * Returns the commit when it is 40 hexadecimal digits (lowercased), otherwise `unknown`.
 */
export const toCommitOrUnknown = (text: string | undefined) => {
    const commit = text?.trim().toLowerCase() ?? ''

    return COMMIT_PATTERN.test(commit) ? commit : UNKNOWN_COMMIT
}

/**
 * Returns the `manifest.txt` lines in contract order. Without `zip` the `sha256` and `bytes` lines are left out, which is the form stored
 * inside the zip itself.
 */
export const toManifestLines = (identity: BundleIdentity, skills: readonly ManifestSkill[], zip?: ZipDigest) => [
    `format=${MANIFEST_FORMAT}`,
    `name=${BUNDLE_NAME}`,
    `version=${identity.version}`,
    `commit=${identity.commit}`,
    `zip=${ZIP_FILE_NAME}`,
    ...(zip === undefined ? [] : [`sha256=${zip.sha256}`, `bytes=${zip.bytes}`]),
    ...skills.map(({ name, title, summary }) => `skill=${[name, title, summary].join(TAB)}`),
]

/**
 * Returns the `manifest.txt` text: {@link toManifestLines} joined with line feeds and ending in one.
 */
export const toManifestText = (...args: Parameters<typeof toManifestLines>) => `${toManifestLines(...args).join(LINE_BREAK)}${LINE_BREAK}`

/**
 * Returns the `manifest.json` text carrying the same information as {@link toManifestText}.
 */
export const toManifestJson = (identity: BundleIdentity, skills: readonly ManifestSkill[], zip?: ZipDigest) =>
    `${JSON.stringify(
        {
            format: MANIFEST_FORMAT,
            name: BUNDLE_NAME,
            version: identity.version,
            commit: identity.commit,
            zip: zip === undefined ? { file: ZIP_FILE_NAME } : { file: ZIP_FILE_NAME, sha256: zip.sha256, bytes: zip.bytes },
            skills: skills.map(({ name, title, summary }) => ({ name, title, summary })),
        },
        null,
        JSON_INDENT,
    )}${LINE_BREAK}`

/**
 * Returns the `sharpening-skills.zip.sha256` line in `sha256sum` format.
 */
export const toChecksumLine = (sha256: string) => `${sha256}${CHECKSUM_SEPARATOR}${ZIP_FILE_NAME}${LINE_BREAK}`

/**
 * Returns true when every slash-separated segment is a plain name (letters, digits, `.`, `_`, `-`) and none is `.` or `..`, so the path
 * stays relative and inside its base directory.
 */
export const isSafeRelativePath = (filePath: string) =>
    filePath.split('/').every((segment) => SAFE_PATH_SEGMENT_PATTERN.test(segment) && !RELATIVE_PATH_SEGMENTS.includes(segment))

const toTextErrors = (label: string, value: unknown) => {
    if (typeof value !== 'string' || value.trim() === '') {
        return [`${label} 은 비어 있지 않은 문자열이어야 합니다.`]
    }
    if (value !== value.trim()) {
        return [`${label} 앞뒤에 공백이 있습니다.`]
    }

    return CONTROL_CHARACTER_PATTERN.test(value) ? [`${label} 에 탭 · 줄바꿈 같은 제어 문자가 있습니다.`] : []
}

const toSkillNameErrors = (label: string, name: unknown) => {
    if (typeof name !== 'string') {
        return [`${label}.name 은 문자열이어야 합니다.`]
    }

    return SKILL_NAME_PATTERN.test(name) && name.length <= SKILL_NAME_MAX_LENGTH
        ? []
        : [`${label}.name 은 소문자 · 숫자 · 하이픈으로 된 ${SKILL_NAME_MAX_LENGTH}자 이하여야 합니다: ${name}`]
}

const toReferenceErrors = (label: string, references: unknown) => {
    if (!isStringArray(references)) {
        return [`${label}.references 는 문자열 배열이어야 합니다.`]
    }

    const unsafe = references.filter((reference) => !isSafeRelativePath(reference))
    const duplicates = references.filter((reference, index) => references.indexOf(reference) !== index)

    return [
        ...unsafe.map((reference) => `${label}.references 의 경로는 저장소 루트 기준 파일 경로여야 합니다: ${reference}`),
        ...[...new Set(duplicates)].map((reference) => `${label}.references 에 같은 경로가 두 번 이상 있습니다: ${reference}`),
    ]
}

const parseSkillEntry = (entry: unknown, index: number) => {
    if (!isRecord(entry)) {
        return { skill: undefined, errors: [`skills[${index}] 는 객체여야 합니다.`] }
    }

    const { name, title, summary, references } = entry
    const label = typeof name === 'string' ? name : `skills[${index}]`
    const unknownKeys = Object.keys(entry).filter((key) => !SKILL_CONFIG_KEYS.includes(key))
    const errors = [
        ...unknownKeys.map((key) => `${label} 에 알 수 없는 키가 있습니다: ${key}`),
        ...toSkillNameErrors(label, name),
        ...toTextErrors(`${label}.title`, title),
        ...toTextErrors(`${label}.summary`, summary),
        ...toReferenceErrors(label, references),
    ]

    if (errors.length > 0 || typeof name !== 'string' || typeof title !== 'string' || typeof summary !== 'string' || !isStringArray(references)) {
        return { skill: undefined, errors }
    }

    return { skill: { name, title, summary, references }, errors }
}

/**
 * Validates the parsed `skills.json` value (`{"skills":[{name,title,summary,references}]}`) and returns the skills in file order together
 * with every problem found. Skills are returned only when the whole file is valid.
 */
export const parseSkillsConfig = (value: unknown) => {
    if (!isRecord(value) || !Array.isArray(value.skills)) {
        return { skills: [], errors: [`${SKILLS_CONFIG_LABEL} 는 {"skills":[...]} 형식이어야 합니다.`] }
    }

    const rawSkills: readonly unknown[] = value.skills
    const entries = rawSkills.map(parseSkillEntry)
    const skills = entries.flatMap(({ skill }) => (skill === undefined ? [] : [skill]))
    const names = rawSkills.flatMap((entry) => (isRecord(entry) && typeof entry.name === 'string' ? [entry.name] : []))
    const duplicateNames = names.filter((name, index) => names.indexOf(name) !== index)
    const errors = [
        ...Object.keys(value)
            .filter((key) => !CONFIG_KEYS.includes(key))
            .map((key) => `${SKILLS_CONFIG_LABEL} 에 알 수 없는 키가 있습니다: ${key}`),
        ...(rawSkills.length === 0 ? [`${SKILLS_CONFIG_LABEL} 의 skills 가 비어 있습니다.`] : []),
        ...entries.flatMap((entry) => entry.errors),
        ...[...new Set(duplicateNames)].map((name) => `${SKILLS_CONFIG_LABEL} 에 같은 skill 이름이 두 번 이상 있습니다: ${name}`),
    ]

    return { skills: errors.length === 0 ? skills : [], errors }
}

const parseYamlOrUndefined = (text: string) => {
    try {
        return Bun.YAML.parse(text)
    } catch {
        return undefined
    }
}

/**
 * Splits a `SKILL.md` source into its frontmatter fields and body with the same reading rules as `scripts/skills.test.ts`.
 */
export const parseSkillDocument = (source: string) => {
    const lines = source.split(LINE_BREAK_PATTERN)
    const closingIndex = lines.indexOf(FRONTMATTER_FENCE, 1)
    const hasFrontmatter = lines[0] === FRONTMATTER_FENCE && closingIndex > 0
    const frontmatterLines = hasFrontmatter ? lines.slice(1, closingIndex).filter((line) => line.trim() !== '') : []
    const fields = frontmatterLines.flatMap((line) => {
        const match = FRONTMATTER_FIELD_PATTERN.exec(line)

        return match ? [{ key: match[1] ?? '', value: (match[2] ?? '').trim() }] : []
    })
    const yaml = parseYamlOrUndefined(frontmatterLines.join(LINE_BREAK))
    const yamlFields = isRecord(yaml) ? yaml : undefined

    return {
        hasFrontmatter,
        malformedFrontmatterLines: frontmatterLines.filter((line) => !FRONTMATTER_FIELD_PATTERN.test(line)),
        keys: fields.map(({ key }) => key),
        name: fields.find(({ key }) => key === 'name')?.value ?? '',
        description: fields.find(({ key }) => key === 'description')?.value ?? '',
        yamlName: yamlFields?.name,
        yamlDescription: yamlFields?.description,
        body: hasFrontmatter
            ? lines
                  .slice(closingIndex + 1)
                  .join(LINE_BREAK)
                  .trim()
            : '',
    }
}

/**
 * Returns the paths written after `references/` in a skill body, in first-appearance order without duplicates. A path cut short by a
 * placeholder such as `<name>` ends in `/` and stands for that directory.
 */
export const extractReferencePaths = (body: string) => [
    ...new Set(Array.from(body.matchAll(REFERENCE_MENTION_PATTERN), (match) => match[1] ?? '').filter((mention) => mention !== '')),
]

/**
 * Returns the problems of one `SKILL.md`: the frontmatter, description and body rules of `scripts/skills.test.ts`, plus every
 * `references/...` path in the body that the skill's `references` list does not cover.
 */
export const validateSkillDocument = (skill: Pick<BundleSkill, 'name' | 'references'>, source: string) => {
    const document = parseSkillDocument(source)
    const label = `${skill.name}/${SKILL_FILE_NAME}`

    if (!document.hasFrontmatter) {
        return [`${label} 는 첫 줄이 --- 인 frontmatter 로 시작해야 합니다.`]
    }

    const sortedKeys = [...document.keys].sort()
    const bodyLineCount = document.body.split(LINE_BREAK).length
    const toolOnlySyntax = TOOL_ONLY_SYNTAX_PATTERNS.filter((pattern) => pattern.test(document.body)).map((pattern) => pattern.source)
    const unlistedReferences = extractReferencePaths(document.body).filter((mention) =>
        mention.endsWith(DIRECTORY_SUFFIX)
            ? !skill.references.some((reference) => reference.startsWith(mention))
            : !skill.references.includes(mention),
    )

    return [
        ...document.malformedFrontmatterLines.map((line) => `${label} frontmatter 에 한 줄짜리 key: value 가 아닌 줄이 있습니다: ${line}`),
        ...(sortedKeys.join() === FRONTMATTER_KEYS.join()
            ? []
            : [`${label} frontmatter 는 name 과 description 두 필드만 둡니다(지금: ${document.keys.join(', ')}).`]),
        ...(document.name === skill.name ? [] : [`${label} 의 name(${document.name})이 폴더 이름과 다릅니다.`]),
        ...(document.description.length >= 1 && document.description.length <= DESCRIPTION_MAX_LENGTH
            ? []
            : [`${label} 의 description 은 1자 이상 ${DESCRIPTION_MAX_LENGTH}자 이하여야 합니다(지금 ${document.description.length}자).`]),
        ...DESCRIPTION_FORBIDDEN_TEXTS.filter((text) => document.description.includes(text)).map(
            (text) => `${label} 의 description 에 ${JSON.stringify(text)} 를 쓰지 않습니다.`,
        ),
        ...(YAML_INDICATOR_START_PATTERN.test(document.description) ? [`${label} 의 description 이 YAML 지시 문자로 시작합니다.`] : []),
        ...(document.yamlName === document.name && document.yamlDescription === document.description
            ? []
            : [`${label} 의 frontmatter 를 YAML 로 읽은 값이 줄에 적힌 글자와 다릅니다.`]),
        ...(bodyLineCount < BODY_LINE_LIMIT ? [] : [`${label} 본문은 ${BODY_LINE_LIMIT}줄 미만이어야 합니다(지금 ${bodyLineCount}줄).`]),
        ...(toolOnlySyntax.length === 0 ? [] : [`${label} 본문에 도구 전용 문법이 있습니다: ${toolOnlySyntax.join(', ')}`]),
        ...unlistedReferences.map((mention) => `${label} 본문이 가리키는 references/${mention} 가 ${SKILLS_CONFIG_LABEL} 의 references 에 없습니다.`),
    ]
}

/**
 * Escapes `&`, `<`, `>`, `"` and `'` for use in HTML text and attribute values.
 */
export const escapeHtml = (text: string) => text.replace(HTML_SPECIAL_CHARACTER_PATTERN, (character) => HTML_ESCAPES.get(character) ?? character)

/**
 * Returns the `{{SKILLS}}` fragment of the site page: one escaped list item per skill, in manifest order.
 */
export const toSkillsHtml = (skills: readonly ManifestSkill[]) =>
    skills
        .map(
            ({ name, title, summary }) =>
                `<li class="skill"><div class="skill-head"><h3>${escapeHtml(title)}</h3><code class="skill-name">${escapeHtml(name)}</code></div><p class="skill-summary">${escapeHtml(summary)}</p></li>`,
        )
        .join(LINE_BREAK)

const isSitePlaceholder = (name: string): name is SitePlaceholder => SITE_PLACEHOLDERS.some((placeholder) => placeholder === name)

/**
 * Returns the problems of the site template: a contract placeholder that does not appear, or a `{{...}}` placeholder that is not in the contract.
 */
export const validateSiteTemplate = (template: string) => {
    const found = new Set(Array.from(template.matchAll(PLACEHOLDER_PATTERN), (match) => match[1] ?? ''))

    return [
        ...SITE_PLACEHOLDERS.filter((placeholder) => !found.has(placeholder)).map(
            (placeholder) => `안내 페이지 템플릿에 {{${placeholder}}} 가 없습니다.`,
        ),
        ...[...found].filter((name) => !isSitePlaceholder(name)).map((name) => `안내 페이지 템플릿에 알 수 없는 자리표시 {{${name}}} 가 있습니다.`),
    ]
}

/**
 * Replaces the contract placeholders of the site template in one pass. Values are inserted as given, so plain text must go through
 * {@link escapeHtml} first. Throws when {@link validateSiteTemplate} finds a problem.
 */
export const renderSiteTemplate = (template: string, values: Record<SitePlaceholder, string>) => {
    const errors = validateSiteTemplate(template)
    if (errors.length > 0) {
        throw new Error(errors.join(LINE_BREAK))
    }

    return template.replace(PLACEHOLDER_PATTERN, (token, name: string) => (isSitePlaceholder(name) ? values[name] : token))
}

const uint16 = (value: number) => [UINT16_BYTES, value] as const
const uint32 = (value: number) => [UINT32_BYTES, value] as const

const toFieldBytes = (fields: readonly (readonly [number, number])[]) => {
    const buffer = Buffer.alloc(fields.reduce((total, [size]) => total + size, 0))
    fields.reduce((offset, [size, value]) => (size === UINT16_BYTES ? buffer.writeUInt16LE(value, offset) : buffer.writeUInt32LE(value, offset)), 0)

    return buffer
}

const toLocalFileHeader = ({ name, compressed, checksum, size }: ZipRecord) =>
    toFieldBytes([
        uint32(ZIP_LOCAL_HEADER_SIGNATURE),
        uint16(ZIP_SPEC_VERSION),
        uint16(ZIP_FLAG_UTF8),
        uint16(ZIP_METHOD_DEFLATE),
        uint16(ZIP_DOS_TIME_MIDNIGHT),
        uint16(ZIP_DOS_DATE_1980_01_01),
        uint32(checksum),
        uint32(compressed.byteLength),
        uint32(size),
        uint16(name.byteLength),
        uint16(ZIP_UNUSED_FIELD),
    ])

const toCentralDirectoryHeader = ({ name, compressed, checksum, size }: ZipRecord, localHeaderOffset: number) =>
    toFieldBytes([
        uint32(ZIP_CENTRAL_HEADER_SIGNATURE),
        uint16(ZIP_VERSION_MADE_BY),
        uint16(ZIP_SPEC_VERSION),
        uint16(ZIP_FLAG_UTF8),
        uint16(ZIP_METHOD_DEFLATE),
        uint16(ZIP_DOS_TIME_MIDNIGHT),
        uint16(ZIP_DOS_DATE_1980_01_01),
        uint32(checksum),
        uint32(compressed.byteLength),
        uint32(size),
        uint16(name.byteLength),
        uint16(ZIP_UNUSED_FIELD),
        uint16(ZIP_UNUSED_FIELD),
        uint16(ZIP_UNUSED_FIELD),
        uint16(ZIP_UNUSED_FIELD),
        uint32(ZIP_EXTERNAL_ATTRIBUTES),
        uint32(localHeaderOffset),
    ])

const toEndOfCentralDirectory = (entryCount: number, centralDirectoryBytes: number, centralDirectoryOffset: number) =>
    toFieldBytes([
        uint32(ZIP_END_RECORD_SIGNATURE),
        uint16(ZIP_UNUSED_FIELD),
        uint16(ZIP_UNUSED_FIELD),
        uint16(entryCount),
        uint16(entryCount),
        uint32(centralDirectoryBytes),
        uint32(centralDirectoryOffset),
        uint16(ZIP_UNUSED_FIELD),
    ])

const compareCodeUnits = (left: string, right: string) => {
    if (left === right) {
        return 0
    }

    return left < right ? -1 : 1
}

/**
 * Writes a reproducible zip archive: entries sorted by path, deflated at level 9, every timestamp fixed at 1980-01-01 00:00, Unix mode
 * `0644`, the UTF-8 name flag set and no directory entries. The same entries always give the same bytes with the same zlib. Throws on an
 * unsafe or duplicate path and on sizes that would need ZIP64.
 */
export const createZipArchive = (entries: readonly ZipEntry[]) => {
    const unsafePaths = entries.filter((entry) => !isSafeRelativePath(entry.path)).map((entry) => entry.path)
    if (unsafePaths.length > 0) {
        throw new Error(`zip 항목 경로가 안전한 상대 경로가 아닙니다: ${unsafePaths.join(', ')}`)
    }

    const sorted = [...entries].sort((left, right) => compareCodeUnits(left.path, right.path))
    const duplicate = sorted.find((entry, index) => index > 0 && sorted[index - 1]?.path === entry.path)
    if (duplicate !== undefined) {
        throw new Error(`zip 항목 경로가 두 번 이상 있습니다: ${duplicate.path}`)
    }
    if (sorted.length > ZIP_MAX_ENTRY_COUNT || sorted.some((entry) => entry.data.byteLength > ZIP_MAX_ENTRY_BYTES)) {
        throw new Error('zip 항목 수나 파일 크기가 ZIP64 없이 쓸 수 있는 범위를 넘습니다.')
    }

    const records = sorted.map(({ path: entryPath, data }) => ({
        name: Buffer.from(entryPath, 'utf8'),
        compressed: deflateRawSync(data, { level: DEFLATE_LEVEL }),
        checksum: crc32(data),
        size: data.byteLength,
    }))
    const localParts = records.map((record) => Buffer.concat([toLocalFileHeader(record), record.name, record.compressed]))
    const offsets = localParts.reduce<readonly number[]>((starts, part) => [...starts, (starts.at(-1) ?? 0) + part.byteLength], [0])
    const centralDirectory = Buffer.concat(
        records.map((record, index) => Buffer.concat([toCentralDirectoryHeader(record, offsets[index] ?? 0), record.name])),
    )

    return new Uint8Array(
        Buffer.concat([...localParts, centralDirectory, toEndOfCentralDirectory(records.length, centralDirectory.byteLength, offsets.at(-1) ?? 0)]),
    )
}

/**
 * Returns the lowercase hexadecimal SHA-256 of the bytes.
 */
export const toSha256Hex = (bytes: Uint8Array) => new Bun.CryptoHasher(SHA256_ALGORITHM).update(bytes).digest(HEX_ENCODING)

/**
 * Parses the CLI arguments. `--out-dir=<path>` (resolved against `cwd`) is the only option.
 */
export const parseBundleArgs = (argv: readonly string[], cwd = process.cwd()) => {
    const unknownArg = argv.find((arg) => !arg.startsWith(OUT_DIR_FLAG_PREFIX))
    if (unknownArg !== undefined) {
        throw new Error(`알 수 없는 인자입니다: ${unknownArg}\n${USAGE}`)
    }

    const outputDirs = argv.map((arg) => arg.slice(OUT_DIR_FLAG_PREFIX.length))
    if (outputDirs.length > 1) {
        throw new Error(`--out-dir 는 한 번만 지정할 수 있습니다.\n${USAGE}`)
    }

    const outputDir = outputDirs.at(0)
    if (outputDir === '') {
        throw new Error(`--out-dir 에 값이 필요합니다. --out-dir=<폴더> 처럼 적습니다.\n${USAGE}`)
    }

    return { outputDir: outputDir === undefined ? undefined : path.resolve(cwd, outputDir) }
}

const isMissingFileError = (error: unknown) => isRecord(error) && error.code === MISSING_FILE_CODE

const isSameOrInside = (parentDir: string, childPath: string) => {
    const relative = path.relative(parentDir, childPath)

    return relative === '' || (!path.isAbsolute(relative) && relative.split(path.sep)[0] !== '..')
}

const readEntriesOrUndefined = async (directory: string) => {
    try {
        return await readdir(directory, { withFileTypes: true })
    } catch (error: unknown) {
        if (isMissingFileError(error)) {
            return undefined
        }
        throw error
    }
}

const readFileOrUndefined = async (filePath: string) => {
    try {
        return (await stat(filePath)).isFile() ? new Uint8Array(await readFile(filePath)) : undefined
    } catch (error: unknown) {
        if (isMissingFileError(error)) {
            return undefined
        }
        throw error
    }
}

const readGitCommit = async (rootDir: string) => {
    try {
        const child = Bun.spawn(GIT_COMMIT_COMMAND, { cwd: rootDir, stdin: 'ignore', stdout: 'pipe', stderr: 'ignore' })
        const [exitCode, stdout] = await Promise.all([child.exited, new Response(child.stdout).text()])

        return exitCode === EXIT_SUCCESS ? stdout : undefined
    } catch {
        return undefined
    }
}

/**
 * Resolves the commit written into the manifests: the given value, else `GITHUB_SHA`, else `git rev-parse HEAD` in `rootDir`, and
 * `unknown` when none of them is a 40-digit commit id.
 */
export const resolveBundleCommit = async (rootDir: string, commit?: string) =>
    toCommitOrUnknown(commit ?? process.env[COMMIT_ENV] ?? (await readGitCommit(rootDir)))

const clearOutputDir = async (rootDir: string, outputDir: string) => {
    if (isSameOrInside(outputDir, rootDir)) {
        throw new Error(`출력 폴더가 저장소 루트이거나 그 상위 폴더라 지우지 않습니다: ${outputDir}`)
    }
    if (isSameOrInside(path.join(rootDir, DISTRIBUTION_DIR_NAME), outputDir)) {
        throw new Error(`출력 폴더가 묶음 원본 폴더(${DISTRIBUTION_DIR_NAME}) 안이라 지우지 않습니다: ${outputDir}`)
    }

    const unknownEntries = ((await readEntriesOrUndefined(outputDir)) ?? [])
        .map((entry) => entry.name)
        .filter((name) => !SITE_FILE_NAMES.includes(name))
    if (unknownEntries.length > 0) {
        throw new Error(`출력 폴더에 묶음 파일이 아닌 항목이 있어 지우지 않습니다: ${unknownEntries.join(', ')} (${outputDir})`)
    }

    await rm(outputDir, { recursive: true, force: true })
}

const readSkillSource = async (rootDir: string, skillsDir: string, skill: BundleSkill) => {
    const skillDir = path.join(skillsDir, skill.name)
    const entries = await readEntriesOrUndefined(skillDir)
    if (entries === undefined) {
        return { skill, document: undefined, references: [], errors: [`${skill.name} 폴더가 없습니다: ${skillDir}`] }
    }

    const extraEntries = entries
        .filter((entry) => entry.name !== SKILL_FILE_NAME && !entry.name.startsWith(HIDDEN_ENTRY_PREFIX))
        .map((entry) => entry.name)
    const document = await readFileOrUndefined(path.join(skillDir, SKILL_FILE_NAME))
    const references = await Promise.all(
        skill.references.map(async (reference) => ({ path: reference, data: await readFileOrUndefined(path.join(rootDir, reference)) })),
    )
    const errors = [
        ...extraEntries.map((name) => `${skill.name} 폴더에는 ${SKILL_FILE_NAME} 만 둡니다(묶음에 들어가지 않는 항목: ${name}).`),
        ...(document === undefined
            ? [`${skill.name}/${SKILL_FILE_NAME} 파일이 없습니다.`]
            : validateSkillDocument(skill, new TextDecoder().decode(document))),
        ...references
            .filter(({ data }) => data === undefined)
            .map(({ path: reference }) => `${skill.name} 의 reference 파일이 저장소에 없습니다: ${reference}`),
    ]

    return {
        skill,
        document,
        references: references.flatMap(({ path: reference, data }) => (data === undefined ? [] : [{ path: reference, data }])),
        errors,
    }
}

const parseJsonOrUndefined = (text: string) => {
    try {
        const parsed: unknown = JSON.parse(text)
        return parsed
    } catch {
        return undefined
    }
}

const readBundleSources = async (rootDir: string) => {
    const distributionDir = path.join(rootDir, DISTRIBUTION_DIR_NAME)
    const skillsDir = path.join(distributionDir, SOURCE_SKILLS_DIR_NAME)
    const [configText, installer, template, rootManifest, skillsDirEntries] = await Promise.all([
        readFile(path.join(skillsDir, SKILLS_CONFIG_FILE_NAME), 'utf8'),
        readFile(path.join(distributionDir, INSTALLER_FILE_NAME)),
        readFile(path.join(distributionDir, SITE_TEMPLATE_DIR_NAME, SITE_INDEX_FILE_NAME), 'utf8'),
        readFile(path.join(rootDir, ROOT_MANIFEST_FILE_NAME), 'utf8'),
        readdir(skillsDir, { withFileTypes: true }),
    ])
    const configValue = parseJsonOrUndefined(configText)
    const config =
        configValue === undefined ? { skills: [], errors: [`${SKILLS_CONFIG_LABEL} 를 JSON 으로 읽지 못했습니다.`] } : parseSkillsConfig(configValue)
    const listedNames = config.skills.map(({ name }) => name)
    const unlistedDirectories = skillsDirEntries
        .filter((entry) => entry.isDirectory() && !entry.name.startsWith(HIDDEN_ENTRY_PREFIX) && !listedNames.includes(entry.name))
        .map((entry) => entry.name)
    const skillSources = await Promise.all(config.skills.map((skill) => readSkillSource(rootDir, skillsDir, skill)))
    const { version } = readManifestIdentity(rootManifest)
    const errors = [
        ...config.errors,
        ...(config.errors.length === 0
            ? unlistedDirectories.map((name) => `${name} 폴더가 ${SKILLS_CONFIG_LABEL} 에 없습니다. 묶음에 넣거나 폴더를 지웁니다.`)
            : []),
        ...skillSources.flatMap((source) => source.errors),
        ...(parseSemver(version) ? [] : [`루트 package.json 의 version 이 SemVer 가 아닙니다: ${version}`]),
        ...validateSiteTemplate(template),
    ]

    if (errors.length > 0) {
        throw new Error(`skills 묶음 검증에 실패했습니다(${errors.length}건).\n${errors.map((error) => `- ${error}`).join(LINE_BREAK)}`)
    }

    return {
        version,
        installer: new Uint8Array(installer),
        template,
        skills: skillSources.flatMap(({ skill, document, references }) => (document === undefined ? [] : [{ skill, document, references }])),
    }
}

const toBundlePath = (...segments: readonly string[]) => [BUNDLE_NAME, ...segments].join('/')

/**
 * Validates the sources and writes the skills site into `outputDir` (default `dist/skills-site`): `install.sh`, `sharpening-skills.zip`,
 * its `.sha256`, `manifest.txt`, `manifest.json` and `index.html`. The previous output is removed first; the build refuses to remove a
 * directory that holds anything other than these files, that contains `rootDir`, or that is inside the `distribution` source folder.
 * Throws, listing every problem, when validation fails.
 */
export const buildSkillsBundle = async ({ rootDir = ROOT_DIR, outputDir, commit }: BuildSkillsBundleOptions = {}) => {
    const resolvedRootDir = path.resolve(rootDir)
    const resolvedOutputDir = path.resolve(outputDir ?? path.join(resolvedRootDir, ...OUTPUT_DIR_SEGMENTS))
    await clearOutputDir(resolvedRootDir, resolvedOutputDir)

    const sources = await readBundleSources(resolvedRootDir)
    const identity = { version: sources.version, commit: await resolveBundleCommit(resolvedRootDir, commit) }
    const skills = sources.skills.map(({ skill }) => skill)
    const encoder = new TextEncoder()
    const zipBytes = createZipArchive([
        { path: toBundlePath(MANIFEST_TEXT_FILE_NAME), data: encoder.encode(toManifestText(identity, skills)) },
        { path: toBundlePath(MANIFEST_JSON_FILE_NAME), data: encoder.encode(toManifestJson(identity, skills)) },
        ...sources.skills.flatMap(({ skill, document, references }) => [
            { path: toBundlePath(BUNDLE_SKILLS_DIR_NAME, skill.name, SKILL_FILE_NAME), data: document },
            ...references.map((reference) => ({
                path: toBundlePath(BUNDLE_SKILLS_DIR_NAME, skill.name, REFERENCES_DIR_NAME, reference.path),
                data: reference.data,
            })),
        ]),
    ])
    const zip = { sha256: toSha256Hex(zipBytes), bytes: zipBytes.byteLength }
    const siteFiles = [
        {
            name: SITE_INDEX_FILE_NAME,
            data: renderSiteTemplate(sources.template, {
                VERSION: escapeHtml(identity.version),
                COMMIT: escapeHtml(identity.commit),
                SHA256: escapeHtml(zip.sha256),
                INSTALL_COMMAND: escapeHtml(INSTALL_COMMAND),
                SKILLS: toSkillsHtml(skills),
            }),
        },
        { name: INSTALLER_FILE_NAME, data: sources.installer },
        { name: MANIFEST_JSON_FILE_NAME, data: toManifestJson(identity, skills, zip) },
        { name: MANIFEST_TEXT_FILE_NAME, data: toManifestText(identity, skills, zip) },
        { name: ZIP_FILE_NAME, data: zipBytes },
        { name: CHECKSUM_FILE_NAME, data: toChecksumLine(zip.sha256) },
    ]

    await mkdir(resolvedOutputDir, { recursive: true })
    await Promise.all(siteFiles.map((file) => writeFile(path.join(resolvedOutputDir, file.name), file.data)))

    return {
        outputDir: resolvedOutputDir,
        ...identity,
        zip,
        files: siteFiles.map(({ name }) => name),
        skills: sources.skills.map(({ skill, references }) => ({ name: skill.name, referenceCount: references.length })),
    }
}

/**
 * Formats the build summary printed by the CLI.
 */
export const formatBundleSummary = (result: Pick<SkillsBundleResult, 'outputDir' | 'version' | 'commit' | 'zip' | 'skills'>) => [
    `skills 묶음을 만들었습니다: ${result.outputDir}`,
    `버전 ${result.version} | 커밋 ${result.commit.slice(0, SHORT_COMMIT_LENGTH)}`,
    `${ZIP_FILE_NAME}: ${formatByteSize(result.zip.bytes)} | sha256 ${result.zip.sha256}`,
    ...result.skills.map(({ name, referenceCount }) => `${name}: reference ${referenceCount}개`),
]

if (import.meta.main) {
    try {
        formatBundleSummary(await buildSkillsBundle(parseBundleArgs(process.argv.slice(2)))).forEach((line) => console.log(line))
    } catch (error: unknown) {
        console.error(error instanceof Error ? error.message : String(error))
        process.exitCode = 1
    }
}
