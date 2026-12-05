import { describe, expect, test } from 'bun:test'
import { existsSync, lstatSync, readdirSync, readFileSync, readlinkSync, realpathSync } from 'node:fs'
import path from 'node:path'
import { isRecord } from './lib/is-record'

const ROOT_DIR = path.resolve(import.meta.dir, '..')
const SKILLS_DIR = path.join(ROOT_DIR, '.claude', 'skills')
const AGENTS_SKILLS_LINK = path.join(ROOT_DIR, '.agents', 'skills')
const SKILL_FILE_NAME = 'SKILL.md'
const EXPECTED_SKILL_NAMES = ['sharpening-design', 'sharpening-extend', 'sharpening-review', 'sharpening-verify'] as const
const LINE_BREAK_PATTERN = /\r?\n/
const FRONTMATTER_FENCE = '---'
const FRONTMATTER_KEYS = ['description', 'name'] as const
const FRONTMATTER_FIELD_PATTERN = /^([A-Za-z][\w-]*):(?: (.*))?$/
const SKILL_NAME_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/
const SKILL_NAME_MAX_LENGTH = 64
const DESCRIPTION_MAX_LENGTH = 1024
const DESCRIPTION_FORBIDDEN_TEXTS = [': ', '<', '>'] as const
const YAML_INDICATOR_START_PATTERN = /^[-?:,[\]{}#&*!|>'"%@`]/
const BODY_LINE_LIMIT = 500
const TOOL_ONLY_SYNTAX_PATTERNS = [/\$ARGUMENTS/, /\$\{CLAUDE_/, /\$\d/, /!`/] as const
const INLINE_CODE_PATTERN = /`([^`\n]+)`/g
const WHITESPACE_PATTERN = /\s+/
const REPOSITORY_PATH_PREFIXES = [
    'AGENTS.md',
    'CLAUDE.md',
    'CHANGELOG.md',
    'docs/',
    'packages/',
    'apps/',
    'scripts/',
    'tokens/',
    'fixtures/',
    '.github/',
    '.claude/',
] as const
const REPOSITORY_PATH_MIN_COUNT = 1
const PATH_PLACEHOLDER_PATTERN = /[*<]/
const CODE_FENCE_PATTERN = /^\s*(?:```|~~~)/
const CLAUDE_ENTRY_FILE = 'CLAUDE.md'
const CLAUDE_IMPORT_LINE = '@AGENTS.md'
const GEMINI_ENTRY_FILE = 'GEMINI.md'
const GEMINI_IMPORT_LINE = '@./AGENTS.md'

const skillDirectoryNames = existsSync(SKILLS_DIR)
    ? readdirSync(SKILLS_DIR, { withFileTypes: true })
          .filter((entry) => entry.isDirectory())
          .map((entry) => entry.name)
          .sort()
    : []

const parseYamlOrUndefined = (text: string) => {
    try {
        return Bun.YAML.parse(text)
    } catch {
        return undefined
    }
}

const readSkill = (directoryName: string) => {
    const filePath = path.join(SKILLS_DIR, directoryName, SKILL_FILE_NAME)
    const hasFile = existsSync(filePath)
    const lines = hasFile ? readFileSync(filePath, 'utf8').split(LINE_BREAK_PATTERN) : []
    const closingIndex = lines.indexOf(FRONTMATTER_FENCE, 1)
    const hasFrontmatter = lines[0] === FRONTMATTER_FENCE && closingIndex > 0
    const frontmatterLines = hasFrontmatter ? lines.slice(1, closingIndex).filter((line) => line.trim() !== '') : []
    const fields = frontmatterLines.flatMap((line) => {
        const match = FRONTMATTER_FIELD_PATTERN.exec(line)

        return match ? [{ key: match[1] ?? '', value: (match[2] ?? '').trim() }] : []
    })
    const yaml = parseYamlOrUndefined(frontmatterLines.join('\n'))
    const yamlFields = isRecord(yaml) ? yaml : undefined
    const body = hasFrontmatter
        ? lines
              .slice(closingIndex + 1)
              .join('\n')
              .trim()
        : ''

    return {
        hasFile,
        firstLine: lines[0],
        hasFrontmatter,
        malformedFrontmatterLines: frontmatterLines.filter((line) => !FRONTMATTER_FIELD_PATTERN.test(line)),
        keys: fields.map((field) => field.key),
        name: fields.find((field) => field.key === 'name')?.value ?? '',
        description: fields.find((field) => field.key === 'description')?.value ?? '',
        yamlName: yamlFields?.name,
        yamlDescription: yamlFields?.description,
        body,
    }
}

const readLinesOutsideCodeFences = (fileName: string) =>
    readFileSync(path.join(ROOT_DIR, fileName), 'utf8')
        .split(LINE_BREAK_PATTERN)
        .reduce<{ lines: readonly string[]; isFenced: boolean }>(
            (state, line) => {
                if (CODE_FENCE_PATTERN.test(line)) {
                    return { lines: state.lines, isFenced: !state.isFenced }
                }

                return state.isFenced ? state : { lines: [...state.lines, line], isFenced: false }
            },
            { lines: [], isFenced: false },
        ).lines

describe('skills 목록', () => {
    test(`기대하는 skill ${EXPECTED_SKILL_NAMES.length}개가 모두 있다`, () => {
        expect(EXPECTED_SKILL_NAMES.filter((name) => !skillDirectoryNames.includes(name))).toEqual([])
    })
})

skillDirectoryNames.forEach((directoryName) => {
    describe(`skill ${directoryName}`, () => {
        const skill = readSkill(directoryName)

        test('SKILL.md 가 있고 첫 줄이 --- 인 frontmatter 로 시작한다', () => {
            expect(skill.hasFile).toBe(true)
            expect(skill.firstLine).toBe(FRONTMATTER_FENCE)
            expect(skill.hasFrontmatter).toBe(true)
        })

        test('frontmatter 는 한 줄짜리 name 과 description 필드뿐이다', () => {
            expect(skill.malformedFrontmatterLines).toEqual([])
            expect([...skill.keys].sort()).toEqual([...FRONTMATTER_KEYS])
        })

        test('name 은 디렉터리 이름과 같고 소문자 · 숫자 · 하이픈으로 된 64자 이하다', () => {
            expect(skill.name).toBe(directoryName)
            expect(skill.name).toMatch(SKILL_NAME_PATTERN)
            expect(skill.name.length).toBeLessThanOrEqual(SKILL_NAME_MAX_LENGTH)
        })

        test('description 은 1자 이상 1024자 이하이고 YAML 로 읽은 값이 줄에 적힌 글자와 같다', () => {
            expect(skill.description.length).toBeGreaterThanOrEqual(1)
            expect(skill.description.length).toBeLessThanOrEqual(DESCRIPTION_MAX_LENGTH)
            expect(DESCRIPTION_FORBIDDEN_TEXTS.filter((text) => skill.description.includes(text))).toEqual([])
            expect(skill.description).not.toMatch(YAML_INDICATOR_START_PATTERN)
            expect(skill.yamlName).toBe(skill.name)
            expect(skill.yamlDescription).toBe(skill.description)
        })

        test('본문은 500줄 미만이고 도구 전용 문법이 없다', () => {
            expect(skill.body.split('\n').length).toBeLessThan(BODY_LINE_LIMIT)
            expect(TOOL_ONLY_SYNTAX_PATTERNS.filter((pattern) => pattern.test(skill.body)).map((pattern) => pattern.source)).toEqual([])
        })

        test('본문의 백틱 안에 저장소 루트 기준 경로가 하나 이상 있고 모두 실제로 있다', () => {
            const repositoryPaths = Array.from(skill.body.matchAll(INLINE_CODE_PATTERN), (match) => match[1] ?? '')
                .flatMap((code) => code.trim().split(WHITESPACE_PATTERN))
                .filter((token) => REPOSITORY_PATH_PREFIXES.some((prefix) => token.startsWith(prefix)))
            const missingPaths = repositoryPaths.filter((repositoryPath) => {
                const placeholderIndex = repositoryPath.search(PATH_PLACEHOLDER_PATTERN)
                const existingPart =
                    placeholderIndex === -1 ? repositoryPath : repositoryPath.slice(0, repositoryPath.lastIndexOf('/', placeholderIndex) + 1)

                return !existsSync(path.join(ROOT_DIR, existingPart))
            })

            expect(repositoryPaths.length).toBeGreaterThanOrEqual(REPOSITORY_PATH_MIN_COUNT)
            expect(missingPaths).toEqual([])
        })
    })
})

describe('도구별 연결', () => {
    test('.agents/skills 는 .claude/skills 와 같은 실제 경로로 가는 상대 심볼릭 링크다', () => {
        expect(lstatSync(AGENTS_SKILLS_LINK).isSymbolicLink()).toBe(true)
        expect(path.isAbsolute(readlinkSync(AGENTS_SKILLS_LINK))).toBe(false)
        expect(realpathSync(AGENTS_SKILLS_LINK)).toBe(realpathSync(SKILLS_DIR))
    })

    test('CLAUDE.md 에 코드 블록 밖의 @AGENTS.md 줄이 있다', () => {
        expect(readLinesOutsideCodeFences(CLAUDE_ENTRY_FILE)).toContain(CLAUDE_IMPORT_LINE)
    })

    test('GEMINI.md 에 코드 블록 밖의 @./AGENTS.md 줄이 있다', () => {
        expect(readLinesOutsideCodeFences(GEMINI_ENTRY_FILE)).toContain(GEMINI_IMPORT_LINE)
    })
})
