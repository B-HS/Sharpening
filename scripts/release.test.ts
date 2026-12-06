import { describe, expect, test } from 'bun:test'
import {
    bumpSemver,
    compareSemver,
    extractUnreleasedBody,
    formatCalendarDate,
    formatSemver,
    insertReleaseSection,
    parseReleaseArgs,
    parseSemver,
    planRelease,
    readManifestIdentity,
    replaceManifestVersion,
    resolveNextVersion,
} from './release'

const SAMPLE_CHANGELOG = [
    '# 변경 이력',
    '',
    '이 문서는 Keep a Changelog 형식을 따릅니다.',
    '',
    '## [Unreleased]',
    '',
    '### 추가',
    '',
    '- 새 기능',
    '',
    '## [0.1.0] - 2026-12-03',
    '',
    '### 추가',
    '',
    '- 초기 릴리스',
    '',
].join('\n')

const SAMPLE_MANIFEST = ['{', '    "name": "@sharpening/css",', '    "version": "0.1.0",', '    "private": true', '}', ''].join('\n')

const createPackage = (name: string, version: string) => ({
    manifestPath: `/repo/${name}/package.json`,
    name,
    version,
    source: SAMPLE_MANIFEST.replace('0.1.0', version),
})

describe('SemVer 파싱과 비교', () => {
    test('유효한 버전을 파싱하고 정규 형식으로 되돌린다', () => {
        expect(parseSemver('1.2.3')).toEqual({ major: 1, minor: 2, patch: 3, prerelease: [] })
        expect(parseSemver('1.2.3-rc.1')).toEqual({ major: 1, minor: 2, patch: 3, prerelease: ['rc', '1'] })
        expect(formatSemver({ major: 0, minor: 1, patch: 0, prerelease: ['beta', '2'] })).toBe('0.1.0-beta.2')
    })

    test('형식이 틀린 버전은 undefined 를 반환한다', () => {
        const invalid = ['', '1', '1.2', '01.2.3', 'v1.2.3', '1.2.3.4', '1.2.3-', '1.2.3-01', '1.2.3+build', 'patch', '1.2.-3']

        invalid.forEach((text) => expect(parseSemver(text)).toBeUndefined())
    })

    test('SemVer 우선순위 규칙대로 비교한다', () => {
        const ordered = [
            '1.0.0-alpha',
            '1.0.0-alpha.1',
            '1.0.0-alpha.beta',
            '1.0.0-beta',
            '1.0.0-beta.2',
            '1.0.0-beta.11',
            '1.0.0-rc.1',
            '1.0.0',
            '1.0.1',
            '1.1.0',
            '2.0.0',
        ]

        ordered.slice(1).forEach((text, index) => {
            const lower = parseSemver(ordered[index] ?? '')
            const higher = parseSemver(text)
            if (!lower || !higher) {
                throw new Error('테스트 입력이 SemVer 가 아닙니다.')
            }

            expect(compareSemver(lower, higher)).toBe(-1)
            expect(compareSemver(higher, lower)).toBe(1)
            expect(compareSemver(higher, higher)).toBe(0)
        })
    })
})

describe('버전 증가', () => {
    test('patch, minor, major 증가는 하위 자리를 0 으로 초기화한다', () => {
        const base = { major: 1, minor: 2, patch: 3, prerelease: [] }

        expect(formatSemver(bumpSemver(base, 'patch'))).toBe('1.2.4')
        expect(formatSemver(bumpSemver(base, 'minor'))).toBe('1.3.0')
        expect(formatSemver(bumpSemver(base, 'major'))).toBe('2.0.0')
    })

    test('키워드와 정확한 버전으로 다음 버전을 결정한다', () => {
        expect(resolveNextVersion('0.1.0', 'patch')).toBe('0.1.1')
        expect(resolveNextVersion('0.1.0', 'minor')).toBe('0.2.0')
        expect(resolveNextVersion('0.1.0', 'major')).toBe('1.0.0')
        expect(resolveNextVersion('0.1.0', '1.0.0-rc.1')).toBe('1.0.0-rc.1')
    })

    test('현재 이하 버전과 잘못된 인자는 거부한다', () => {
        expect(() => resolveNextVersion('0.1.0', '0.1.0')).toThrow('보다 커야')
        expect(() => resolveNextVersion('0.2.0', '0.1.9')).toThrow('보다 커야')
        expect(() => resolveNextVersion('0.1.0', 'banana')).toThrow('형식이 아닙니다')
        expect(() => resolveNextVersion('not-semver', 'patch')).toThrow('SemVer 형식이 아닙니다')
    })

    test('프리릴리스에서 키워드 증가는 거부하고 정확한 버전은 허용한다', () => {
        expect(() => resolveNextVersion('1.0.0-rc.1', 'patch')).toThrow('프리릴리스')
        expect(resolveNextVersion('1.0.0-rc.1', '1.0.0')).toBe('1.0.0')
    })
})

describe('기본 릴리스 날짜', () => {
    const KST_JUST_AFTER_MIDNIGHT = new Date('2026-12-03T15:30:00Z')

    test('자정 직후 KST 는 UTC 로는 전날이어도 KST 달력 날짜를 쓴다', () => {
        expect(formatCalendarDate(KST_JUST_AFTER_MIDNIGHT, 'Asia/Seoul')).toBe('2026-12-04')
        expect(formatCalendarDate(KST_JUST_AFTER_MIDNIGHT, 'UTC')).toBe('2026-12-03')
    })

    test('KST 하루 마지막 순간과 연말 경계도 해당 시간대 날짜를 쓴다', () => {
        expect(formatCalendarDate(new Date('2026-12-04T14:59:59Z'), 'Asia/Seoul')).toBe('2026-12-04')
        expect(formatCalendarDate(new Date('2026-12-31T16:00:00Z'), 'Asia/Seoul')).toBe('2027-01-01')
    })

    test('시간대를 생략하면 실행 환경의 로컬 날짜를 쓴다', () => {
        const localNoon = new Date(2026, 11, 4, 12, 0, 0)

        expect(formatCalendarDate(localNoon)).toBe('2026-12-04')
        expect(formatCalendarDate(new Date(2026, 11, 4, 0, 30, 0))).toBe('2026-12-04')
    })
})

describe('인자 검증', () => {
    test('기본값은 dry-run 이다', () => {
        expect(parseReleaseArgs(['patch'])).toEqual({ specifier: 'patch', shouldApply: false, shouldPack: false, date: undefined })
    })

    test('옵션을 구조화한다', () => {
        expect(parseReleaseArgs(['1.2.3', '--apply', '--pack', '--date=2026-12-04'])).toEqual({
            specifier: '1.2.3',
            shouldApply: true,
            shouldPack: true,
            date: '2026-12-04',
        })
    })

    test('버전 인자가 없거나 여러 개이거나 형식이 틀리면 거부한다', () => {
        expect(() => parseReleaseArgs([])).toThrow('정확히 하나')
        expect(() => parseReleaseArgs(['patch', 'minor'])).toThrow('정확히 하나')
        expect(() => parseReleaseArgs(['1.2'])).toThrow('형식이 아닙니다')
        expect(() => parseReleaseArgs(['--apply'])).toThrow('정확히 하나')
    })

    test('알 수 없는 옵션은 거부하고 --publish 는 태그 푸시 게시 흐름을 안내하며 거부한다', () => {
        expect(() => parseReleaseArgs(['patch', '--force'])).toThrow('알 수 없는 옵션')
        expect(() => parseReleaseArgs(['patch', '--publish'])).toThrow('release 는 --publish 를 받지 않습니다')
        expect(() => parseReleaseArgs(['patch', '--publish'])).toThrow('v<버전> 태그를 푸시하면 GitHub Actions 의 Release 워크플로가 한다')
    })

    test('존재하지 않는 날짜와 중복 날짜는 거부한다', () => {
        expect(() => parseReleaseArgs(['patch', '--date=2026-13-01'])).toThrow('날짜')
        expect(() => parseReleaseArgs(['patch', '--date=2026-02-30'])).toThrow('날짜')
        expect(() => parseReleaseArgs(['patch', '--date=12/04/2026'])).toThrow('날짜')
        expect(() => parseReleaseArgs(['patch', '--date=2026-12-04', '--date=2026-12-05'])).toThrow('한 번만')
    })
})

describe('CHANGELOG 삽입', () => {
    test('Unreleased 내용을 새 버전 섹션으로 옮기고 Unreleased 를 비운다', () => {
        const next = insertReleaseSection(SAMPLE_CHANGELOG, '0.2.0', '2026-12-04')

        expect(next).toBe(
            [
                '# 변경 이력',
                '',
                '이 문서는 Keep a Changelog 형식을 따릅니다.',
                '',
                '## [Unreleased]',
                '',
                '## [0.2.0] - 2026-12-04',
                '',
                '### 추가',
                '',
                '- 새 기능',
                '',
                '## [0.1.0] - 2026-12-03',
                '',
                '### 추가',
                '',
                '- 초기 릴리스',
                '',
            ].join('\n'),
        )
    })

    test('삽입 결과에서 다시 Unreleased 를 채워 연속 릴리스할 수 있다', () => {
        const first = insertReleaseSection(SAMPLE_CHANGELOG, '0.2.0', '2026-12-04')
        const refilled = first.replace('## [Unreleased]\n', '## [Unreleased]\n\n### 수정\n\n- 버그 수정\n')
        const second = insertReleaseSection(refilled, '0.2.1', '2026-12-05')

        expect(second).toContain('## [0.2.1] - 2026-12-05\n\n### 수정\n\n- 버그 수정\n\n## [0.2.0] - 2026-12-04')
        expect(extractUnreleasedBody(second)).toBe('')
    })

    test('이후 섹션이 없어도 마지막 Unreleased 를 옮긴다', () => {
        const only = '# 변경 이력\n\n## [Unreleased]\n\n- 변경\n'

        expect(insertReleaseSection(only, '0.1.0', '2026-12-03')).toBe('# 변경 이력\n\n## [Unreleased]\n\n## [0.1.0] - 2026-12-03\n\n- 변경\n')
    })

    test('Unreleased 가 없거나 비었거나 버전이 중복이면 거부한다', () => {
        expect(() => insertReleaseSection('# 변경 이력\n', '0.2.0', '2026-12-04')).toThrow('Unreleased')
        expect(() => insertReleaseSection('# 변경 이력\n\n## [Unreleased]\n\n## [0.1.0] - 2026-12-03\n', '0.2.0', '2026-12-04')).toThrow(
            '비어 있습니다',
        )
        expect(() => insertReleaseSection(SAMPLE_CHANGELOG, '0.1.0', '2026-12-04')).toThrow('이미 0.1.0')
        expect(() => insertReleaseSection(SAMPLE_CHANGELOG, 'x', '2026-12-04')).toThrow('SemVer')
        expect(() => insertReleaseSection(SAMPLE_CHANGELOG, '0.2.0', '2026-1-4')).toThrow('YYYY-MM-DD')
    })

    test('Unreleased 본문을 추출한다', () => {
        expect(extractUnreleasedBody(SAMPLE_CHANGELOG)).toBe('### 추가\n\n- 새 기능')
        expect(extractUnreleasedBody('# 변경 이력\n')).toBe('')
    })
})

describe('package.json 버전 교체', () => {
    test('version 필드만 바꾸고 나머지 바이트는 유지한다', () => {
        const next = replaceManifestVersion(SAMPLE_MANIFEST, '0.2.0')

        expect(next).toBe(SAMPLE_MANIFEST.replace('0.1.0', '0.2.0'))
    })

    test('version 필드가 없으면 거부한다', () => {
        expect(() => replaceManifestVersion('{ "name": "x" }', '0.2.0')).toThrow('version 필드')
    })

    test('name 과 version 을 읽고 형식이 틀리면 거부한다', () => {
        expect(readManifestIdentity(SAMPLE_MANIFEST)).toEqual({ name: '@sharpening/css', version: '0.1.0' })
        expect(() => readManifestIdentity('{"name": "x"}')).toThrow('문자열 name 과 version')
        expect(() => readManifestIdentity('[]')).toThrow('문자열 name 과 version')
    })
})

describe('릴리스 계획', () => {
    const packages = [createPackage('root', '0.1.0'), createPackage('packages/css', '0.1.0'), createPackage('apps/showcase', '0.1.0')]

    test('모든 package.json 을 같은 버전으로 올리고 CHANGELOG 를 갱신한다', () => {
        const plan = planRelease(packages, SAMPLE_CHANGELOG, 'minor', '2026-12-04')

        expect(plan.currentVersion).toBe('0.1.0')
        expect(plan.nextVersion).toBe('0.2.0')
        expect(plan.nextManifests).toHaveLength(3)
        plan.nextManifests.forEach(({ source }) => expect(source).toContain('"version": "0.2.0"'))
        expect(plan.nextChangelog).toContain('## [0.2.0] - 2026-12-04')
    })

    test('버전이 어긋난 상태에서 키워드 증가는 거부하고 정확한 버전은 통일한다', () => {
        const drifted = [createPackage('root', '0.1.0'), createPackage('packages/css', '0.3.0')]

        expect(() => planRelease(drifted, SAMPLE_CHANGELOG, 'patch', '2026-12-04')).toThrow('lockstep')
        expect(planRelease(drifted, SAMPLE_CHANGELOG, '0.4.0', '2026-12-04').nextVersion).toBe('0.4.0')
        expect(() => planRelease(drifted, SAMPLE_CHANGELOG, '0.2.0', '2026-12-04')).toThrow('보다 커야')
    })

    test('대상이 없으면 거부한다', () => {
        expect(() => planRelease([], SAMPLE_CHANGELOG, 'patch', '2026-12-04')).toThrow('대상 package.json')
    })
})
