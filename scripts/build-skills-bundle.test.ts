import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { realpathSync } from 'node:fs'
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import {
    buildSkillsBundle,
    createZipArchive,
    escapeHtml,
    extractReferencePaths,
    isSafeRelativePath,
    parseBundleArgs,
    parseSkillsConfig,
    renderSiteTemplate,
    toChecksumLine,
    toCommitOrUnknown,
    toManifestJson,
    toManifestLines,
    toManifestText,
    toSha256Hex,
    toSkillsHtml,
    validateSiteTemplate,
    validateSkillDocument,
} from './build-skills-bundle'
import { isRecord } from './lib/is-record'
import { readManifestIdentity } from './release'

const ROOT_DIR = path.resolve(import.meta.dir, '..')
const DISTRIBUTION_DIR = path.join(ROOT_DIR, 'distribution')
const SKILLS_CONFIG_PATH = path.join(DISTRIBUTION_DIR, 'skills', 'skills.json')
const INSTALLER_PATH = path.join(DISTRIBUTION_DIR, 'install.sh')
const TEMPLATE_PATH = path.join(DISTRIBUTION_DIR, 'site', 'index.html')
const ROOT_MANIFEST_PATH = path.join(ROOT_DIR, 'package.json')
const BUNDLE_NAME = 'sharpening-skills'
const ZIP_FILE_NAME = `${BUNDLE_NAME}.zip`
const CHECKSUM_FILE_NAME = `${ZIP_FILE_NAME}.sha256`
const MANIFEST_TEXT_FILE_NAME = 'manifest.txt'
const MANIFEST_JSON_FILE_NAME = 'manifest.json'
const INSTALLER_FILE_NAME = 'install.sh'
const INDEX_FILE_NAME = 'index.html'
const SKILL_FILE_NAME = 'SKILL.md'
const REFERENCES_DIR_NAME = 'references'
const SITE_FILE_NAMES = [
    INDEX_FILE_NAME,
    INSTALLER_FILE_NAME,
    MANIFEST_JSON_FILE_NAME,
    MANIFEST_TEXT_FILE_NAME,
    ZIP_FILE_NAME,
    CHECKSUM_FILE_NAME,
].sort()
const MANIFEST_KEYS = ['format', 'name', 'version', 'commit', 'zip', 'sha256', 'bytes']
const INNER_MANIFEST_KEYS = ['format', 'name', 'version', 'commit', 'zip']
const SKILL_LINE_KEY = 'skill'
const TEST_COMMIT = '0123456789abcdef0123456789abcdef01234567'
const OTHER_COMMIT = 'fedcba9876543210fedcba9876543210fedcba98'
const UNKNOWN_COMMIT = 'unknown'
const INSTALL_COMMAND = 'curl -fsSL https://b-hs.github.io/Sharpening/install.sh | sh'
const SHA256_PATTERN = /^[0-9a-f]{64}$/
const CHECKSUM_LINE_PATTERN = /^[0-9a-f]{64} {2}sharpening-skills\.zip\n$/
const PLACEHOLDER_LEFTOVER_PATTERN = /\{\{[A-Z0-9_]+\}\}/
const ZIP_LOCAL_HEADER_MAGIC = 'PK\u0003\u0004'
const LINE_BREAK = '\n'
const TAB = '\t'
const KEY_VALUE_SEPARATOR = '='
const SYSTEM_PATH = '/usr/bin:/bin:/usr/sbin:/sbin'
const UNZIP_COMMAND = Bun.which('unzip', { PATH: SYSTEM_PATH })
const CURL_COMMAND = Bun.which('curl', { PATH: SYSTEM_PATH })
const POSIX_SHELL = '/bin/sh'
const UNZIP_SKIP_REASON = 'unzip CLI 가 없어 zip 목록 · 무결성 확인과 설치 스크립트 연동 테스트를 건너뜁니다.'
const CURL_SKIP_REASON = 'curl 이 없어 설치 스크립트 연동 테스트를 건너뜁니다.'
const INSTALLER_LOCALE = 'C'
const INSTALL_TOOLS = 'claude,gemini'
const CLAUDE_SKILLS_PATH = path.join('.claude', 'skills')
const AGENTS_SKILLS_PATH = path.join('.agents', 'skills')
const MARKER_FILE_NAME = '.sharpening-skills'
const HOST = '127.0.0.1'
const NOT_FOUND_STATUS = 404
const EXIT_SUCCESS = 0
const TEST_TIMEOUT_MS = 60_000
const FIXTURE_SKILL = 'fixture-skill'
const FIXTURE_REFERENCE = 'docs/guide.md'
const FIXTURE_VERSION = '1.2.3'
const STALE_TEXT = 'stale output\n'
const HIDDEN_FILE_NAME = '.DS_Store'

const toFixtureSkillMarkdown = ({ extraFrontmatter = '', body = `Read \`references/${FIXTURE_REFERENCE}\` first.` } = {}) =>
    `---\nname: ${FIXTURE_SKILL}\ndescription: Fixture skill for the bundle tests.\n${extraFrontmatter}---\n\n# ${FIXTURE_SKILL}\n\n${body}\n`

const VALID_SKILL_SOURCE = toFixtureSkillMarkdown()

let workRoot = ''

const parseJson = (text: string) => {
    const parsed: unknown = JSON.parse(text)

    if (!isRecord(parsed)) {
        throw new Error('JSON 이 객체가 아닙니다')
    }

    return parsed
}

const readRepositorySkills = async () => {
    const { skills, errors } = parseSkillsConfig(JSON.parse(await readFile(SKILLS_CONFIG_PATH, 'utf8')))

    if (errors.length > 0) {
        throw new Error(errors.join(LINE_BREAK))
    }

    return skills
}

const readManifestEntries = (text: string) =>
    text
        .split(LINE_BREAK)
        .filter((line) => line !== '')
        .map((line) => ({ key: line.slice(0, line.indexOf(KEY_VALUE_SEPARATOR)), value: line.slice(line.indexOf(KEY_VALUE_SEPARATOR) + 1) }))

const runCommand = async (command: string[], cwd = ROOT_DIR) => {
    const child = Bun.spawn(command, { cwd, stdin: 'ignore', stdout: 'pipe', stderr: 'pipe' })
    const [exitCode, stdout, stderr] = await Promise.all([child.exited, new Response(child.stdout).text(), new Response(child.stderr).text()])

    return { exitCode, stdout, stderr }
}

const listZipEntries = async (zipPath: string) => {
    const result = await runCommand([UNZIP_COMMAND ?? 'unzip', '-Z1', zipPath])
    expect(result.exitCode).toBe(EXIT_SUCCESS)

    return result.stdout.split(LINE_BREAK).filter((line) => line !== '')
}

const createOutputDir = (name: string) => path.join(workRoot, 'out', name)

type FixtureOptions = { references?: readonly string[]; skillSource?: string; extraDirectories?: readonly string[] }

const createFixture = async ({ references = [FIXTURE_REFERENCE], skillSource = VALID_SKILL_SOURCE, extraDirectories = [] }: FixtureOptions = {}) => {
    const rootDir = await mkdtemp(path.join(workRoot, 'fixture-'))
    const skillsDir = path.join(rootDir, 'distribution', 'skills')
    await Promise.all(
        [
            path.join(skillsDir, FIXTURE_SKILL),
            path.join(rootDir, 'distribution', 'site'),
            path.join(rootDir, 'docs'),
            ...extraDirectories.map((name) => path.join(skillsDir, name)),
        ].map((directory) => mkdir(directory, { recursive: true })),
    )
    await Promise.all([
        writeFile(path.join(rootDir, 'package.json'), JSON.stringify({ name: 'fixture', version: FIXTURE_VERSION })),
        writeFile(
            path.join(skillsDir, 'skills.json'),
            JSON.stringify({ skills: [{ name: FIXTURE_SKILL, title: 'Fixture', summary: 'A fixture skill.', references }] }),
        ),
        writeFile(path.join(skillsDir, FIXTURE_SKILL, SKILL_FILE_NAME), skillSource),
        writeFile(path.join(rootDir, 'distribution', INSTALLER_FILE_NAME), '#!/bin/sh\n'),
        writeFile(path.join(rootDir, 'distribution', 'site', INDEX_FILE_NAME), await readFile(TEMPLATE_PATH)),
        writeFile(path.join(rootDir, FIXTURE_REFERENCE), '# Guide\n'),
    ])

    return rootDir
}

const expectBuildFailure = async (rootDir: string, message: RegExp) => {
    const outputDir = path.join(rootDir, 'out')
    await mkdir(outputDir, { recursive: true })
    await writeFile(path.join(outputDir, MANIFEST_TEXT_FILE_NAME), STALE_TEXT)

    await expect(buildSkillsBundle({ rootDir, outputDir, commit: TEST_COMMIT })).rejects.toThrow(message)
    expect(await Bun.file(path.join(outputDir, MANIFEST_TEXT_FILE_NAME)).exists()).toBe(false)
}

beforeAll(async () => {
    workRoot = realpathSync(await mkdtemp(path.join(tmpdir(), 'sharpening-skills-bundle-')))

    if (UNZIP_COMMAND === null) {
        console.warn(UNZIP_SKIP_REASON)
    }
    if (CURL_COMMAND === null) {
        console.warn(CURL_SKIP_REASON)
    }
})

afterAll(async () => {
    if (workRoot !== '') {
        await rm(workRoot, { recursive: true, force: true })
    }
})

describe('manifest 문자열', () => {
    const identity = { version: '0.2.0', commit: TEST_COMMIT }
    const skills = [
        { name: 'sharpening-setup', title: 'Install and Configure', summary: 'Installs Sharpening.' },
        { name: 'sharpening-ui', title: 'Build Screens', summary: 'Builds screens.' },
    ]
    const zip = { sha256: 'a'.repeat(64), bytes: 1234 }

    test('manifest.txt 는 계약 순서대로 key=value 줄을 쓰고 skill 줄은 이름 · 제목 · 요약을 탭으로 나눈다', () => {
        expect(toManifestLines(identity, skills, zip)).toEqual([
            'format=1',
            'name=sharpening-skills',
            'version=0.2.0',
            `commit=${TEST_COMMIT}`,
            'zip=sharpening-skills.zip',
            `sha256=${zip.sha256}`,
            'bytes=1234',
            `skill=sharpening-setup${TAB}Install and Configure${TAB}Installs Sharpening.`,
            `skill=sharpening-ui${TAB}Build Screens${TAB}Builds screens.`,
        ])
        expect(toManifestText(identity, skills, zip)).toBe(`${toManifestLines(identity, skills, zip).join(LINE_BREAK)}${LINE_BREAK}`)
    })

    test('zip 안에 넣는 manifest 는 sha256 · bytes 줄과 키가 없다', () => {
        expect(toManifestLines(identity, skills).map((line) => line.slice(0, line.indexOf(KEY_VALUE_SEPARATOR)))).toEqual([
            ...INNER_MANIFEST_KEYS,
            SKILL_LINE_KEY,
            SKILL_LINE_KEY,
        ])
        expect(parseJson(toManifestJson(identity, skills)).zip).toEqual({ file: ZIP_FILE_NAME })
    })

    test('manifest.json 은 manifest.txt 와 같은 정보를 담는다', () => {
        expect(parseJson(toManifestJson(identity, skills, zip))).toEqual({
            format: 1,
            name: BUNDLE_NAME,
            version: identity.version,
            commit: identity.commit,
            zip: { file: ZIP_FILE_NAME, sha256: zip.sha256, bytes: zip.bytes },
            skills,
        })
    })

    test('.sha256 은 sha256sum 형식 한 줄이다', () => {
        expect(toChecksumLine(zip.sha256)).toMatch(CHECKSUM_LINE_PATTERN)
    })

    test('커밋은 40자 16진수만 받고 나머지는 unknown 이다', () => {
        expect(toCommitOrUnknown(`${TEST_COMMIT.toUpperCase()}\n`)).toBe(TEST_COMMIT)
        expect(toCommitOrUnknown(TEST_COMMIT.slice(0, 7))).toBe(UNKNOWN_COMMIT)
        expect(toCommitOrUnknown('')).toBe(UNKNOWN_COMMIT)
        expect(toCommitOrUnknown(undefined)).toBe(UNKNOWN_COMMIT)
    })
})

describe('skills.json 검증', () => {
    const validSkill = { name: 'sharpening-ui', title: 'Build Screens', summary: 'Builds screens.', references: ['docs/ai/RULES.md'] }

    test('계약 형식이면 순서대로 skill 을 돌려준다', () => {
        expect(parseSkillsConfig({ skills: [validSkill, { ...validSkill, name: 'sharpening-setup' }] })).toEqual({
            skills: [validSkill, { ...validSkill, name: 'sharpening-setup' }],
            errors: [],
        })
    })

    test('형식이 어긋나면 skill 을 돌려주지 않고 문제를 모두 적는다', () => {
        const { skills, errors } = parseSkillsConfig({
            skills: [
                { ...validSkill, name: 'Bad_Name' },
                { ...validSkill, title: `Tab${TAB}Title` },
                { ...validSkill, name: 'sharpening-ui', references: ['../escape.md', '/absolute.md', 'docs/', 'docs/a.md', 'docs/a.md'] },
                { ...validSkill, extra: true },
            ],
            other: 1,
        })

        expect(skills).toEqual([])
        expect(errors.join(LINE_BREAK)).toContain('Bad_Name')
        expect(errors.join(LINE_BREAK)).toContain('제어 문자')
        expect(errors.filter((error) => error.includes('저장소 루트 기준 파일 경로'))).toHaveLength(3)
        expect(errors.join(LINE_BREAK)).toContain('같은 경로가 두 번 이상')
        expect(errors.join(LINE_BREAK)).toContain('알 수 없는 키가 있습니다: extra')
        expect(errors.join(LINE_BREAK)).toContain('알 수 없는 키가 있습니다: other')
        expect(errors.join(LINE_BREAK)).toContain('같은 skill 이름이 두 번 이상')
    })

    test('skills 가 없거나 비어 있으면 실패한다', () => {
        expect(parseSkillsConfig({}).errors).toHaveLength(1)
        expect(parseSkillsConfig({ skills: [] }).errors).toHaveLength(1)
        expect(parseSkillsConfig([]).errors).toHaveLength(1)
    })

    test('references 경로는 저장소 루트 기준 상대 파일 경로만 받는다', () => {
        expect(['docs/ai/RULES.md', 'docs/tokens.json'].every(isSafeRelativePath)).toBe(true)
        expect(['', '/docs/a.md', 'docs/../a.md', './docs/a.md', 'docs//a.md', 'docs\\a.md', 'docs/a b.md'].some(isSafeRelativePath)).toBe(false)
    })
})

describe('SKILL.md 검증', () => {
    const skill = { name: FIXTURE_SKILL, references: [FIXTURE_REFERENCE, 'docs/components/CATALOG.md'] }

    test('본문의 references/ 경로를 처음 나온 순서대로 중복 없이 뽑는다', () => {
        expect(
            extractReferencePaths(
                [
                    '`references/docs/ai/RULES.md` 3절과 references/docs/tokens.json 를 봅니다.',
                    '문장 끝의 references/docs/ai/RULES.md.',
                    '`references/docs/components/<이름>.md`',
                    'references 폴더, references/ 아래, my-references/docs/x.md, skills/a/references/docs/y.md',
                ].join(LINE_BREAK),
            ),
        ).toEqual(['docs/ai/RULES.md', 'docs/tokens.json', 'docs/components/'])
    })

    test('규칙에 맞는 문서는 문제가 없다', () => {
        expect(validateSkillDocument(skill, VALID_SKILL_SOURCE)).toEqual([])
        expect(validateSkillDocument(skill, toFixtureSkillMarkdown({ body: '`references/docs/components/<이름>.md`' }))).toEqual([])
    })

    test('frontmatter 가 없거나 필드가 더 있거나 name 이 다르면 실패한다', () => {
        expect(validateSkillDocument(skill, '# no frontmatter\n')).toHaveLength(1)
        expect(validateSkillDocument(skill, toFixtureSkillMarkdown({ extraFrontmatter: 'license: MIT\n' })).join(LINE_BREAK)).toContain(
            'name 과 description 두 필드만',
        )
        expect(validateSkillDocument({ ...skill, name: 'other-skill' }, VALID_SKILL_SOURCE).join(LINE_BREAK)).toContain('폴더 이름과 다릅니다')
    })

    test('description 은 길이 · 금지 문자 · YAML 해석 규칙을 지킨다', () => {
        const withDescription = (description: string) => VALID_SKILL_SOURCE.replace('Fixture skill for the bundle tests.', description)

        expect(validateSkillDocument(skill, withDescription('Uses: colon')).join(LINE_BREAK)).toContain('": "')
        expect(validateSkillDocument(skill, withDescription('Has <tag>')).join(LINE_BREAK)).toContain('"<"')
        expect(validateSkillDocument(skill, withDescription('*starts with an indicator')).join(LINE_BREAK)).toContain('YAML 지시 문자')
        expect(validateSkillDocument(skill, withDescription('x'.repeat(1025))).join(LINE_BREAK)).toContain('1024자 이하')
    })

    test('본문은 500줄 미만이고 도구 전용 문법이 없다', () => {
        expect(validateSkillDocument(skill, toFixtureSkillMarkdown({ body: 'line\n'.repeat(500) })).join(LINE_BREAK)).toContain('500줄 미만')
        expect(validateSkillDocument(skill, toFixtureSkillMarkdown({ body: 'Use $ARGUMENTS here.' })).join(LINE_BREAK)).toContain('도구 전용 문법')
    })

    test('본문이 가리키는 references 경로가 목록에 없으면 실패한다', () => {
        const errors = validateSkillDocument(
            skill,
            toFixtureSkillMarkdown({ body: '`references/docs/missing.md` 와 `references/docs/patterns/<이름>.md`' }),
        )

        expect(errors).toEqual([
            `${FIXTURE_SKILL}/SKILL.md 본문이 가리키는 references/docs/missing.md 가 distribution/skills/skills.json 의 references 에 없습니다.`,
            `${FIXTURE_SKILL}/SKILL.md 본문이 가리키는 references/docs/patterns/ 가 distribution/skills/skills.json 의 references 에 없습니다.`,
        ])
    })
})

describe('안내 페이지', () => {
    const values = { VERSION: '1.0.0', COMMIT: TEST_COMMIT, SHA256: 'b'.repeat(64), INSTALL_COMMAND: 'cmd', SKILLS: '<li>x</li>' }

    test('HTML 특수 문자를 이스케이프한다', () => {
        expect(escapeHtml(`<a href="x">Tom & Jerry's</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&#39;s&lt;/a&gt;')
    })

    test('skill 목록 조각은 값마다 이스케이프한다', () => {
        expect(toSkillsHtml([{ name: 'a-skill', title: 'A & B', summary: '<b>bold</b>' }])).toBe(
            '<li class="skill"><div class="skill-head"><h3>A &amp; B</h3><code class="skill-name">a-skill</code></div><p class="skill-summary">&lt;b&gt;bold&lt;/b&gt;</p></li>',
        )
    })

    test('저장소 템플릿에는 계약의 자리표시 다섯 개만 있다', async () => {
        expect(validateSiteTemplate(await readFile(TEMPLATE_PATH, 'utf8'))).toEqual([])
    })

    test('자리표시를 한 번에 바꾸고 값 안의 자리표시는 다시 바꾸지 않는다', () => {
        const template = '{{VERSION}} {{COMMIT}} {{SHA256}} {{INSTALL_COMMAND}} {{SKILLS}} {{VERSION}}'

        expect(renderSiteTemplate(template, { ...values, INSTALL_COMMAND: '{{VERSION}}' })).toBe(
            `1.0.0 ${TEST_COMMIT} ${'b'.repeat(64)} {{VERSION}} <li>x</li> 1.0.0`,
        )
    })

    test('빠진 자리표시나 알 수 없는 자리표시가 있으면 실패한다', () => {
        expect(validateSiteTemplate('{{VERSION}} {{COMMIT}} {{SHA256}} {{INSTALL_COMMAND}} {{SKILLS}} {{UNKNOWN}}')).toEqual([
            '안내 페이지 템플릿에 알 수 없는 자리표시 {{UNKNOWN}} 가 있습니다.',
        ])
        expect(() => renderSiteTemplate('{{VERSION}}', values)).toThrow('{{COMMIT}}')
    })
})

describe('zip 쓰기', () => {
    const encoder = new TextEncoder()
    const entries = [
        { path: 'sharpening-skills/skills/b/SKILL.md', data: encoder.encode('---\nname: b\n---\n한국어 본문\n') },
        { path: 'sharpening-skills/manifest.txt', data: encoder.encode('format=1\n') },
        { path: 'sharpening-skills/skills/a/references/docs/ai/RULES.md', data: encoder.encode('rules\n'.repeat(200)) },
        { path: 'sharpening-skills/empty.txt', data: new Uint8Array() },
    ]

    test('입력 순서와 관계없이 같은 항목이면 같은 바이트를 만든다', () => {
        const first = createZipArchive(entries)

        expect(new TextDecoder().decode(first.slice(0, ZIP_LOCAL_HEADER_MAGIC.length))).toBe(ZIP_LOCAL_HEADER_MAGIC)
        expect(toSha256Hex(createZipArchive([...entries].reverse()))).toBe(toSha256Hex(first))
        expect(toSha256Hex(first)).toMatch(SHA256_PATTERN)
    })

    test('안전하지 않은 경로나 같은 경로가 두 번 있으면 실패한다', () => {
        expect(() => createZipArchive([{ path: '../escape.txt', data: new Uint8Array() }])).toThrow('안전한 상대 경로')
        expect(() => createZipArchive([{ path: '/absolute.txt', data: new Uint8Array() }])).toThrow('안전한 상대 경로')
        expect(() => createZipArchive([...entries, entries[0] ?? { path: '', data: new Uint8Array() }])).toThrow('두 번 이상')
    })

    test.skipIf(UNZIP_COMMAND === null)('unzip 이 경로 순서대로 읽고 내용과 CRC 가 맞다', async () => {
        const zipPath = path.join(workRoot, 'unit.zip')
        await writeFile(zipPath, createZipArchive(entries))
        const check = await runCommand([UNZIP_COMMAND ?? 'unzip', '-tq', zipPath])
        const korean = await runCommand([UNZIP_COMMAND ?? 'unzip', '-p', zipPath, 'sharpening-skills/skills/b/SKILL.md'])

        expect(check.exitCode).toBe(EXIT_SUCCESS)
        expect(await listZipEntries(zipPath)).toEqual(entries.map((entry) => entry.path).sort())
        expect(korean.stdout).toBe('---\nname: b\n---\n한국어 본문\n')
    })
})

describe('명령행 인자', () => {
    test('--out-dir 만 받고 현재 폴더 기준으로 푼다', () => {
        expect(parseBundleArgs([], '/work')).toEqual({ outputDir: undefined })
        expect(parseBundleArgs(['--out-dir=site'], '/work')).toEqual({ outputDir: path.resolve('/work', 'site') })
        expect(() => parseBundleArgs(['--out-dir='], '/work')).toThrow('값이 필요합니다')
        expect(() => parseBundleArgs(['--out-dir=a', '--out-dir=b'], '/work')).toThrow('한 번만')
        expect(() => parseBundleArgs(['--publish'], '/work')).toThrow('알 수 없는 인자')
    })
})

describe('저장소 원본으로 묶음 만들기', () => {
    const firstOutputDir = () => createOutputDir('first')
    const secondOutputDir = () => createOutputDir('second')

    beforeAll(async () => {
        await mkdir(firstOutputDir(), { recursive: true })
        await writeFile(path.join(firstOutputDir(), ZIP_FILE_NAME), STALE_TEXT)
        await buildSkillsBundle({ outputDir: firstOutputDir(), commit: TEST_COMMIT })
        await buildSkillsBundle({ outputDir: secondOutputDir(), commit: TEST_COMMIT })
    })

    test('계약의 파일 6개만 만든다', async () => {
        expect((await readdir(firstOutputDir())).sort()).toEqual(SITE_FILE_NAMES)
    })

    test('manifest.txt 는 계약 순서와 값을 따르고 sha256 · bytes 가 실제 zip 과 같다', async () => {
        const [manifestText, zipBytes, rootManifest, skills] = await Promise.all([
            readFile(path.join(firstOutputDir(), MANIFEST_TEXT_FILE_NAME), 'utf8'),
            Bun.file(path.join(firstOutputDir(), ZIP_FILE_NAME)).bytes(),
            readFile(ROOT_MANIFEST_PATH, 'utf8'),
            readRepositorySkills(),
        ])
        const entries = readManifestEntries(manifestText)

        expect(manifestText.endsWith(LINE_BREAK)).toBe(true)
        expect(entries.map(({ key }) => key)).toEqual([...MANIFEST_KEYS, ...skills.map(() => SKILL_LINE_KEY)])
        expect(entries.slice(0, MANIFEST_KEYS.length).map(({ value }) => value)).toEqual([
            '1',
            BUNDLE_NAME,
            readManifestIdentity(rootManifest).version,
            TEST_COMMIT,
            ZIP_FILE_NAME,
            toSha256Hex(zipBytes),
            String(zipBytes.byteLength),
        ])
        expect(entries.slice(MANIFEST_KEYS.length).map(({ value }) => value)).toEqual(
            skills.map(({ name, title, summary }) => [name, title, summary].join(TAB)),
        )
    })

    test('manifest.json · .sha256 · install.sh · index.html 이 같은 묶음을 가리킨다', async () => {
        const [manifestJson, checksum, zipBytes, installer, sourceInstaller, page] = await Promise.all([
            readFile(path.join(firstOutputDir(), MANIFEST_JSON_FILE_NAME), 'utf8'),
            readFile(path.join(firstOutputDir(), CHECKSUM_FILE_NAME), 'utf8'),
            Bun.file(path.join(firstOutputDir(), ZIP_FILE_NAME)).bytes(),
            Bun.file(path.join(firstOutputDir(), INSTALLER_FILE_NAME)).bytes(),
            Bun.file(INSTALLER_PATH).bytes(),
            readFile(path.join(firstOutputDir(), INDEX_FILE_NAME), 'utf8'),
        ])
        const sha256 = toSha256Hex(zipBytes)
        const manifest = parseJson(manifestJson)
        const skills = await readRepositorySkills()

        expect(manifest.zip).toEqual({ file: ZIP_FILE_NAME, sha256, bytes: zipBytes.byteLength })
        expect(manifest.skills).toEqual(skills.map(({ name, title, summary }) => ({ name, title, summary })))
        expect(checksum).toBe(`${sha256}  ${ZIP_FILE_NAME}\n`)
        expect(toSha256Hex(installer)).toBe(toSha256Hex(sourceInstaller))
        expect(page).not.toMatch(PLACEHOLDER_LEFTOVER_PATTERN)
        expect(page).toContain(sha256)
        expect(page).toContain(TEST_COMMIT)
        expect(page).toContain(escapeHtml(INSTALL_COMMAND))
        skills.forEach(({ name, title }) => {
            expect(page).toContain(`<code class="skill-name">${name}</code>`)
            expect(page).toContain(escapeHtml(title))
        })
    })

    test('같은 입력으로 두 번 만들면 모든 파일이 같은 바이트다', async () => {
        const hashes = await Promise.all(
            [firstOutputDir(), secondOutputDir()].map(async (outputDir) =>
                Promise.all(SITE_FILE_NAMES.map(async (fileName) => toSha256Hex(await Bun.file(path.join(outputDir, fileName)).bytes()))),
            ),
        )

        expect(hashes[0]).toEqual(hashes[1] ?? [])
    })

    test('커밋이 바뀌면 zip 바이트도 바뀐다', async () => {
        const result = await buildSkillsBundle({ outputDir: createOutputDir('other-commit'), commit: OTHER_COMMIT })

        expect(result.commit).toBe(OTHER_COMMIT)
        expect(result.zip.sha256).not.toBe(toSha256Hex(await Bun.file(path.join(firstOutputDir(), ZIP_FILE_NAME)).bytes()))
    })

    test.skipIf(UNZIP_COMMAND === null)('zip 은 sharpening-skills/ 아래 manifest 두 개와 skill 마다 SKILL.md · references 만 담는다', async () => {
        const zipPath = path.join(firstOutputDir(), ZIP_FILE_NAME)
        const skills = await readRepositorySkills()
        const [check, innerManifest] = await Promise.all([
            runCommand([UNZIP_COMMAND ?? 'unzip', '-tq', zipPath]),
            runCommand([UNZIP_COMMAND ?? 'unzip', '-p', zipPath, `${BUNDLE_NAME}/${MANIFEST_TEXT_FILE_NAME}`]),
        ])
        const expectedEntries = [
            `${BUNDLE_NAME}/${MANIFEST_JSON_FILE_NAME}`,
            `${BUNDLE_NAME}/${MANIFEST_TEXT_FILE_NAME}`,
            ...skills.flatMap(({ name, references }) => [
                `${BUNDLE_NAME}/skills/${name}/${SKILL_FILE_NAME}`,
                ...references.map((reference) => `${BUNDLE_NAME}/skills/${name}/${REFERENCES_DIR_NAME}/${reference}`),
            ]),
        ].sort()

        expect(check.exitCode).toBe(EXIT_SUCCESS)
        expect(await listZipEntries(zipPath)).toEqual(expectedEntries)
        expect(readManifestEntries(innerManifest.stdout).map(({ key }) => key)).toEqual([...INNER_MANIFEST_KEYS, ...skills.map(() => SKILL_LINE_KEY)])
    })
})

describe('검증 실패', () => {
    test('검증에 맞는 원본은 묶음을 만들고 skill 폴더의 숨김 파일은 넘어간다', async () => {
        const rootDir = await createFixture()
        await writeFile(path.join(rootDir, 'distribution', 'skills', FIXTURE_SKILL, HIDDEN_FILE_NAME), STALE_TEXT)
        const result = await buildSkillsBundle({ rootDir, outputDir: path.join(rootDir, 'out'), commit: TEST_COMMIT })

        expect(result.version).toBe(FIXTURE_VERSION)
        expect(result.skills).toEqual([{ name: FIXTURE_SKILL, referenceCount: 1 }])
    })

    test('references 파일이 저장소에 없으면 실패하고 이전 출력도 남기지 않는다', async () => {
        const rootDir = await createFixture({ references: [FIXTURE_REFERENCE, 'docs/missing.md'] })

        await expectBuildFailure(rootDir, /reference 파일이 저장소에 없습니다: docs\/missing\.md/)
    })

    test('frontmatter 가 규칙에 어긋나면 실패한다', async () => {
        const rootDir = await createFixture({ skillSource: toFixtureSkillMarkdown({ extraFrontmatter: 'allowed-tools: Bash\n' }) })

        await expectBuildFailure(rootDir, /frontmatter 는 name 과 description 두 필드만/)
    })

    test('본문이 가리키는 references 경로가 목록에 없으면 실패한다', async () => {
        const rootDir = await createFixture({
            skillSource: toFixtureSkillMarkdown({ body: '`references/docs/guide.md` 와 `references/docs/other.md`' }),
        })

        await expectBuildFailure(rootDir, /references\/docs\/other\.md 가 distribution\/skills\/skills\.json 의 references 에 없습니다/)
    })

    test('skills.json 에 없는 skill 폴더가 있으면 실패한다', async () => {
        const rootDir = await createFixture({ extraDirectories: ['forgotten-skill'] })

        await expectBuildFailure(rootDir, /forgotten-skill 폴더가 distribution\/skills\/skills\.json 에 없습니다/)
    })

    test('skill 폴더에 SKILL.md 말고 묶음에 들어가지 않는 파일이 있으면 실패한다', async () => {
        const rootDir = await createFixture()
        await writeFile(path.join(rootDir, 'distribution', 'skills', FIXTURE_SKILL, 'notes.md'), STALE_TEXT)

        await expectBuildFailure(rootDir, /묶음에 들어가지 않는 항목: notes\.md/)
    })

    test('묶음 파일이 아닌 항목이 있는 폴더나 저장소 루트는 출력 폴더로 지우지 않는다', async () => {
        const rootDir = await createFixture()
        const outputDir = path.join(rootDir, 'not-site')
        await mkdir(outputDir, { recursive: true })
        await writeFile(path.join(outputDir, 'notes.txt'), STALE_TEXT)

        await expect(buildSkillsBundle({ rootDir, outputDir })).rejects.toThrow('묶음 파일이 아닌 항목')
        await expect(buildSkillsBundle({ rootDir, outputDir: rootDir })).rejects.toThrow('저장소 루트이거나 그 상위 폴더')
        expect(await readFile(path.join(outputDir, 'notes.txt'), 'utf8')).toBe(STALE_TEXT)
        expect(await Bun.file(path.join(rootDir, 'package.json')).exists()).toBe(true)
    })

    test('묶음 원본 폴더(distribution) 안은 출력 폴더로 지우지 않고 안내 페이지 템플릿을 남긴다', async () => {
        const rootDir = await createFixture()
        const templatePath = path.join(rootDir, 'distribution', 'site', INDEX_FILE_NAME)
        const template = await readFile(templatePath)

        await expect(buildSkillsBundle({ rootDir, outputDir: path.dirname(templatePath) })).rejects.toThrow('묶음 원본 폴더(distribution) 안')
        await expect(buildSkillsBundle({ rootDir, outputDir: path.join(rootDir, 'distribution') })).rejects.toThrow('묶음 원본 폴더(distribution) 안')
        expect(await readFile(templatePath)).toEqual(template)
    })
})

describe.skipIf(UNZIP_COMMAND === null || CURL_COMMAND === null)('설치 스크립트 연동', () => {
    let server: ReturnType<typeof Bun.serve> | undefined
    const siteDir = () => createOutputDir('served')

    beforeAll(async () => {
        await buildSkillsBundle({ outputDir: siteDir(), commit: TEST_COMMIT })
        server = Bun.serve({
            hostname: HOST,
            port: 0,
            fetch: async (request) => {
                const filePath = path.resolve(siteDir(), `.${decodeURIComponent(new URL(request.url).pathname)}`)
                const file = Bun.file(filePath)

                if (!filePath.startsWith(`${siteDir()}${path.sep}`) || !(await file.exists())) {
                    return new Response(null, { status: NOT_FOUND_STATUS })
                }

                return new Response(file)
            },
        })
    })

    afterAll(async () => {
        await server?.stop(true)
    })

    test(
        '실제 묶음을 --yes 로 Claude · Gemini 경로에 설치하면 SKILL.md 가 가리키는 references 가 모두 들어 있다',
        async () => {
            const caseDir = await mkdtemp(path.join(workRoot, 'install-'))
            const [home, project, temp] = ['home', 'project', 'tmp'].map((name) => path.join(caseDir, name))
            await Promise.all([home, project, temp].map((directory) => mkdir(directory, { recursive: true })))
            const child = Bun.spawn(
                [POSIX_SHELL, INSTALLER_PATH, '--yes', '--tools', INSTALL_TOOLS, '--dir', project, '--base-url', server?.url.href ?? ''],
                {
                    cwd: caseDir,
                    env: { PATH: SYSTEM_PATH, HOME: home, TMPDIR: temp, LANG: INSTALLER_LOCALE },
                    stdin: 'ignore',
                    stdout: 'pipe',
                    stderr: 'pipe',
                    detached: true,
                },
            )
            const [exitCode, stderr] = await Promise.all([child.exited, new Response(child.stderr).text()])
            const skills = await readRepositorySkills()

            expect({ exitCode, stderr }).toEqual({ exitCode: EXIT_SUCCESS, stderr: '' })

            const installed = await Promise.all(
                [CLAUDE_SKILLS_PATH, AGENTS_SKILLS_PATH].flatMap((skillsPath) =>
                    skills.map(async ({ name, references }) => {
                        const skillDir = path.join(project, skillsPath, name)
                        const body = await readFile(path.join(skillDir, SKILL_FILE_NAME), 'utf8')
                        const files = [...references, ...extractReferencePaths(body).filter((mention) => !mention.endsWith('/'))].map((reference) =>
                            path.join(skillDir, REFERENCES_DIR_NAME, reference),
                        )
                        const present = await Promise.all(files.map((filePath) => Bun.file(filePath).exists()))

                        return {
                            name,
                            missing: files.filter((_, index) => !present[index]),
                            marker: (await readFile(path.join(skillDir, MARKER_FILE_NAME), 'utf8')).includes(`commit=${TEST_COMMIT}`),
                        }
                    }),
                ),
            )

            expect(installed.filter(({ missing, marker }) => missing.length > 0 || !marker)).toEqual([])
        },
        TEST_TIMEOUT_MS,
    )
})
