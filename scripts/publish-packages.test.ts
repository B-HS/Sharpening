import { afterEach, beforeEach, describe, expect, mock, spyOn, test } from 'bun:test'
import { readPackManifests } from './pack-packages'
import {
    findChangelogNotices,
    findTarballBlockers,
    formatPublishSummary,
    hasPublishFailure,
    parsePublishArgs,
    parseReleaseTag,
    publishTarballs,
    readTarballContents,
    resolveReleaseVersion,
    toDistTag,
    toLookupCommand,
    toPublishCommand,
    toPublishOrder,
    toRegistryState,
    toRequiredPaths,
    type CommandOutput,
} from './publish-packages'
import { loadWorkspacePackages } from './release'

const TARBALL_SPEC = './dist/packages/sharpening-css-0.2.0.tgz'
const SCROLLBAR_TOC_TARBALL_SPEC = './dist/packages/sharpening-scrollbar-toc-0.2.0.tgz'
const NATIVE_TARBALL_SPEC = './dist/packages/sharpening-native-0.2.0.tgz'
const SHADCN_TARBALL_SPEC = './dist/packages/sharpening-shadcn-0.2.0.tgz'
const PUBLISH_TARBALLS = [
    { name: '@sharpening/css', tarballSpec: TARBALL_SPEC },
    { name: '@sharpening/scrollbar-toc', tarballSpec: SCROLLBAR_TOC_TARBALL_SPEC },
    { name: '@sharpening/native', tarballSpec: NATIVE_TARBALL_SPEC },
    { name: '@sharpening/shadcn', tarballSpec: SHADCN_TARBALL_SPEC },
]
const COMMAND_TARGET_INDEX = 2
const PUBLISH_FAILURE_EXIT_CODE = 1
const INVALID_RELEASE_TAGS = ['0.2.0', 'v0.2', 'v01.0.0', 'v1.0.0+build.1', 'release-0.2.0', 'V0.2.0', 'v']
const PUBLISHED_PACKAGE_NAMES = ['@sharpening/css', '@sharpening/native', '@sharpening/scrollbar-toc', '@sharpening/shadcn']
const NPM_NOT_FOUND_STDERR = ['npm error code E404', 'npm error 404 Not Found - GET https://registry.npmjs.org/@sharpening%2fcss - Not found'].join(
    '\n',
)
const NPM_NOT_FOUND_OUTPUT = { exitCode: 1, stdout: '', stderr: NPM_NOT_FOUND_STDERR }

const createFakeRunners = ({
    lookupOutputs = {},
    publishExitCodes = {},
}: {
    lookupOutputs?: Record<string, CommandOutput>
    publishExitCodes?: Record<string, number>
}) => ({
    runCaptured: mock((command: readonly string[]) => Promise.resolve(lookupOutputs[command[COMMAND_TARGET_INDEX] ?? ''] ?? NPM_NOT_FOUND_OUTPUT)),
    runInherited: mock((command: readonly string[]) => Promise.resolve(publishExitCodes[command[COMMAND_TARGET_INDEX] ?? ''] ?? 0)),
})

const SAMPLE_CHANGELOG = [
    '# 변경 이력',
    '',
    '## [Unreleased]',
    '',
    '### 추가',
    '',
    '- 새 기능',
    '',
    '## [0.1.0] - 2026-12-03',
    '',
    '- 초기 릴리스',
    '',
].join('\n')
const RELEASED_CHANGELOG = ['# 변경 이력', '', '## [Unreleased]', '', '## [0.2.0] - 2026-12-06', '', '- 새 기능', ''].join('\n')

const LOCKSTEP_MANIFESTS = [
    { name: 'sharpening', version: '0.2.0' },
    { name: '@sharpening/css', version: '0.2.0' },
    { name: '@sharpening/shadcn', version: '0.2.0' },
    { name: '@sharpening/showcase', version: '0.2.0' },
]

const SAMPLE_MANIFEST = {
    name: '@sharpening/css',
    version: '0.2.0',
    files: ['dist/sharpening.css', 'tokens.css'],
    exports: { '.': './dist/sharpening.css', './tokens.css': './tokens.css', './package.json': './package.json' },
    peerDependencies: { react: '^19.0.0' },
}
const SAMPLE_ENTRY_PATHS = ['package.json', 'LICENSE', 'README.md', 'dist/sharpening.css', 'tokens.css']

describe('인자 검증', () => {
    test('기본값은 dry-run 이고 태그와 provenance 가 없다', () => {
        expect(parsePublishArgs([])).toEqual({ mode: 'dry-run', gitTag: undefined, shouldProvenance: false })
    })

    test('--check 는 점검만, --publish 는 태그와 함께 실제 게시를 뜻한다', () => {
        expect(parsePublishArgs(['--check', '--git-tag=v0.2.0'])).toEqual({ mode: 'check', gitTag: 'v0.2.0', shouldProvenance: false })
        expect(parsePublishArgs(['--publish', '--provenance', '--git-tag=v0.2.0'])).toEqual({
            mode: 'publish',
            gitTag: 'v0.2.0',
            shouldProvenance: true,
        })
    })

    test('--publish 는 --git-tag 없이 거부한다', () => {
        expect(() => parsePublishArgs(['--publish'])).toThrow('--publish 에는 --git-tag=v<버전> 이 필요합니다')
    })

    test('--provenance 는 --publish 없이 거부하고 --check 와 --publish 는 함께 쓸 수 없다', () => {
        expect(() => parsePublishArgs(['--provenance'])).toThrow('--provenance 는 --publish 와 함께만')
        expect(() => parsePublishArgs(['--check', '--publish', '--git-tag=v0.2.0'])).toThrow('함께 쓸 수 없습니다')
    })

    test('알 수 없는 옵션, 위치 인자, 빈 태그, 중복 태그를 거부한다', () => {
        expect(() => parsePublishArgs(['--apply'])).toThrow('알 수 없는 옵션입니다: --apply')
        expect(() => parsePublishArgs(['--dry-run'])).toThrow('알 수 없는 옵션입니다: --dry-run')
        expect(() => parsePublishArgs(['--tag=next'])).toThrow('알 수 없는 옵션입니다: --tag')
        expect(() => parsePublishArgs(['v0.2.0'])).toThrow('위치 인자')
        expect(() => parsePublishArgs(['--git-tag='])).toThrow('--git-tag 에 값이 필요합니다')
        expect(() => parsePublishArgs(['--git-tag=v0.2.0', '--git-tag=v0.3.0'])).toThrow('한 번만')
    })
})

describe('태그 해석', () => {
    test('v 뒤의 SemVer 를 버전으로 돌려준다(프리릴리스 포함)', () => {
        expect(parseReleaseTag('v0.2.0')).toBe('0.2.0')
        expect(parseReleaseTag('v1.0.0-rc.1')).toBe('1.0.0-rc.1')
    })

    test('v 가 없거나 SemVer 가 아니거나 빌드 메타데이터가 있으면 거부한다', () => {
        INVALID_RELEASE_TAGS.forEach((tag) => {
            expect(() => parseReleaseTag(tag)).toThrow('버전 태그는 v<SemVer> 형식이어야 합니다')
        })
    })
})

describe('버전 일치 확인', () => {
    test('모든 package.json 이 태그 버전과 같으면 그 버전을 돌려준다', () => {
        expect(resolveReleaseVersion(LOCKSTEP_MANIFESTS, '0.2.0')).toBe('0.2.0')
    })

    test('태그 없이 부르면 package.json 끼리 같은지만 보고 공통 버전을 돌려준다', () => {
        expect(resolveReleaseVersion(LOCKSTEP_MANIFESTS)).toBe('0.2.0')
    })

    test('태그 버전과 다른 package.json 을 나열해 거부한다', () => {
        expect(() => resolveReleaseVersion(LOCKSTEP_MANIFESTS, '0.3.0')).toThrow(
            '태그 버전 0.3.0 과 다른 package.json 이 있습니다: sharpening@0.2.0, @sharpening/css@0.2.0, @sharpening/shadcn@0.2.0, @sharpening/showcase@0.2.0',
        )
        expect(() =>
            resolveReleaseVersion(
                LOCKSTEP_MANIFESTS.map((manifest) => (manifest.name === '@sharpening/showcase' ? { ...manifest, version: '0.1.0' } : manifest)),
                '0.2.0',
            ),
        ).toThrow('태그 버전 0.2.0 과 다른 package.json 이 있습니다: @sharpening/showcase@0.1.0')
    })

    test('태그 없이 버전이 서로 다르면 모든 버전을 적어 거부한다', () => {
        expect(() => resolveReleaseVersion([...LOCKSTEP_MANIFESTS.slice(0, 1), { name: '@sharpening/css', version: '0.1.0' }])).toThrow(
            'package.json 버전이 서로 다릅니다(lockstep 아님): sharpening@0.2.0, @sharpening/css@0.1.0',
        )
    })

    test('대상이 없거나 버전이 SemVer 가 아니면 거부한다', () => {
        expect(() => resolveReleaseVersion([])).toThrow('package.json 이 없습니다')
        expect(() => resolveReleaseVersion([{ name: 'sharpening', version: '0.2' }])).toThrow('SemVer 형식이 아닙니다')
    })
})

describe('게시 순서', () => {
    test('의존하는 패키지를 먼저 게시하고 한 번에 하나씩 나열한다', () => {
        const order = toPublishOrder([
            { name: '@sharpening/css', dependencyNames: [] },
            { name: '@sharpening/scrollbar-toc', dependencyNames: ['@happy-dom/global-registrator'] },
            { name: '@sharpening/shadcn', dependencyNames: ['@sharpening/css', '@sharpening/scrollbar-toc', 'react'] },
            { name: '@sharpening/native', dependencyNames: ['react'] },
        ])

        expect(order.map(({ name }) => name)).toEqual(['@sharpening/css', '@sharpening/scrollbar-toc', '@sharpening/native', '@sharpening/shadcn'])
    })

    test('서로 의존하는 패키지는 예외를 던진다', () => {
        expect(() =>
            toPublishOrder([
                { name: 'a', dependencyNames: ['b'] },
                { name: 'b', dependencyNames: ['a'] },
            ]),
        ).toThrow('패키지 의존이 순환합니다')
    })
})

describe('dist-tag', () => {
    test('정식 버전은 latest, 프리릴리스는 next 다', () => {
        expect(toDistTag('0.2.0')).toBe('latest')
        expect(toDistTag('1.0.0-rc.1')).toBe('next')
        expect(toDistTag('1.0.0-0')).toBe('next')
    })

    test('SemVer 가 아니면 거부한다', () => {
        expect(() => toDistTag('latest')).toThrow('SemVer 형식이 아닙니다')
    })
})

describe('명령 구성', () => {
    test('레지스트리 조회는 이름@버전의 version 만 묻는다', () => {
        expect(toLookupCommand('@sharpening/css', '0.2.0')).toEqual(['npm', 'view', '@sharpening/css@0.2.0', 'version'])
    })

    test('정식 버전 dry-run 은 --tag 없이 공개 접근과 --dry-run 으로 실행한다', () => {
        expect(toPublishCommand({ tarballSpec: TARBALL_SPEC, distTag: 'latest', shouldPublish: false, shouldProvenance: false })).toEqual([
            'npm',
            'publish',
            TARBALL_SPEC,
            '--access',
            'public',
            '--dry-run',
        ])
    })

    test('프리릴리스는 --tag next 를 붙인다', () => {
        expect(toPublishCommand({ tarballSpec: TARBALL_SPEC, distTag: 'next', shouldPublish: false, shouldProvenance: false })).toEqual([
            'npm',
            'publish',
            TARBALL_SPEC,
            '--access',
            'public',
            '--tag',
            'next',
            '--dry-run',
        ])
    })

    test('실제 게시는 --dry-run 을 빼고 provenance 를 요청하면 --provenance 를 붙인다', () => {
        expect(toPublishCommand({ tarballSpec: TARBALL_SPEC, distTag: 'latest', shouldPublish: true, shouldProvenance: true })).toEqual([
            'npm',
            'publish',
            TARBALL_SPEC,
            '--access',
            'public',
            '--provenance',
        ])
    })
})

describe('레지스트리 조회 판정', () => {
    test('종료 코드 0 과 그 버전 출력이면 이미 게시된 것이다', () => {
        expect(toRegistryState({ exitCode: 0, stdout: '0.2.0\n', stderr: '' }, '0.2.0')).toBe('published')
    })

    test('종료 코드가 0 이 아니고 E404 이면 게시 대상이다(버전 없음, 패키지 없음)', () => {
        expect(toRegistryState({ exitCode: 1, stdout: '', stderr: NPM_NOT_FOUND_STDERR }, '0.2.0')).toBe('missing')
        expect(
            toRegistryState({ exitCode: 1, stdout: '', stderr: 'npm error code E404\nnpm error 404 No match found for version 0.2.0' }, '0.2.0'),
        ).toBe('missing')
    })

    test('그 밖의 실패나 예상하지 못한 출력은 판정하지 않는다', () => {
        expect(toRegistryState({ exitCode: 1, stdout: '', stderr: 'npm error code ETIMEDOUT' }, '0.2.0')).toBe('unknown')
        expect(toRegistryState({ exitCode: 0, stdout: '', stderr: '' }, '0.2.0')).toBe('unknown')
        expect(toRegistryState({ exitCode: 0, stdout: '0.1.0\n', stderr: '' }, '0.2.0')).toBe('unknown')
    })
})

describe('게시에 필요한 파일', () => {
    test('LICENSE, README.md, files 항목, exports 대상을 중복 없이 모은다', () => {
        expect(
            toRequiredPaths({
                files: ['dist', 'theme.css'],
                exports: {
                    './theme': './theme.css',
                    './tokens': { types: './dist/tokens.d.ts', default: './dist/tokens.js' },
                    './package.json': './package.json',
                },
            }),
        ).toEqual(['LICENSE', 'README.md', 'dist', 'theme.css', 'dist/tokens.d.ts', 'dist/tokens.js', 'package.json'])
    })

    test('와일드카드 패턴은 한 경로를 가리키지 않으므로 뺀다', () => {
        expect(
            toRequiredPaths({
                files: ['dist/**'],
                exports: { './components/*': { types: './dist/components/*.d.ts', default: './dist/components/*.js' } },
            }),
        ).toEqual(['LICENSE', 'README.md'])
    })
})

describe('tarball 점검', () => {
    test('gzip tarball 의 package/ 아래 경로와 package.json 을 읽는다', async () => {
        const archive = new Bun.Archive(
            { 'package/package.json': JSON.stringify(SAMPLE_MANIFEST), 'package/dist/sharpening.css': ':root{}' },
            { compress: 'gzip' },
        )
        const contents = await readTarballContents(await archive.bytes())

        expect([...contents.entryPaths].sort()).toEqual(['dist/sharpening.css', 'package.json'])
        expect(contents.manifest).toEqual(SAMPLE_MANIFEST)
    })

    test('package.json 이 없는 tarball 은 manifest 가 없다', async () => {
        const archive = new Bun.Archive({ 'package/index.js': 'export {}' }, { compress: 'gzip' })

        expect((await readTarballContents(await archive.bytes())).manifest).toBeUndefined()
    })

    test('이름 · 버전이 맞고 필요한 파일이 모두 있으면 막는 것이 없다', () => {
        expect(findTarballBlockers({ name: '@sharpening/css', version: '0.2.0', entryPaths: SAMPLE_ENTRY_PATHS, manifest: SAMPLE_MANIFEST })).toEqual(
            [],
        )
    })

    test('files 의 디렉터리 항목은 그 아래 파일이 있으면 있는 것으로 본다', () => {
        expect(
            findTarballBlockers({
                name: '@sharpening/css',
                version: '0.2.0',
                entryPaths: ['package.json', 'LICENSE', 'README.md', 'dist/index.js'],
                manifest: { name: '@sharpening/css', version: '0.2.0', files: ['dist'] },
            }),
        ).toEqual([])
    })

    test('버전 불일치, private, workspace: 범위, 빠진 파일을 각각 막는다', () => {
        expect(
            findTarballBlockers({
                name: '@sharpening/shadcn',
                version: '0.2.0',
                entryPaths: ['package.json', 'LICENSE'],
                manifest: {
                    name: '@sharpening/shadcn',
                    version: '0.1.0',
                    private: true,
                    files: ['dist'],
                    peerDependencies: { '@sharpening/css': 'workspace:^', react: '^19.0.0' },
                    devDependencies: { '@sharpening/css': 'workspace:*' },
                },
            }),
        ).toEqual([
            '@sharpening/shadcn: tarball 의 package.json 이 @sharpening/shadcn@0.1.0 입니다(기대: @sharpening/shadcn@0.2.0).',
            '@sharpening/shadcn: tarball 의 package.json 에 private 이 있습니다.',
            '@sharpening/shadcn: workspace: 범위가 남아 있습니다: devDependencies.@sharpening/css=workspace:*, peerDependencies.@sharpening/css=workspace:^',
            '@sharpening/shadcn: tarball 에 필요한 파일이 없습니다: README.md, dist',
        ])
    })

    test('package.json 이 없으면 그것만 알린다', () => {
        expect(findTarballBlockers({ name: '@sharpening/css', version: '0.2.0', entryPaths: [], manifest: undefined })).toEqual([
            '@sharpening/css: tarball 에 package.json 이 없습니다.',
        ])
    })
})

describe('변경 이력 안내', () => {
    test('게시할 버전 섹션이 있고 Unreleased 가 비었으면 안내가 없다', () => {
        expect(findChangelogNotices(RELEASED_CHANGELOG, '0.2.0')).toEqual([])
    })

    test('Unreleased 에 변경이 남아 있으면 그 변경이 게시할 버전에 실린다고 알린다', () => {
        expect(findChangelogNotices(SAMPLE_CHANGELOG, '0.1.0')).toEqual([
            'CHANGELOG.md 의 [Unreleased] 에 버전으로 옮기지 않은 변경이 있습니다. 지금 게시하면 그 변경이 0.1.0 에 실립니다.',
        ])
    })

    test('게시할 버전 섹션이 없으면 알린다', () => {
        expect(findChangelogNotices(RELEASED_CHANGELOG, '0.3.0')).toEqual(['CHANGELOG.md 에 0.3.0 섹션이 없습니다.'])
    })
})

describe('요약', () => {
    test('게시 결과를 모드, 태그, 버전, dist-tag 와 패키지별 표로 적는다', () => {
        expect(
            formatPublishSummary({
                mode: 'publish',
                gitTag: 'v0.2.0',
                version: '0.2.0',
                distTag: 'latest',
                results: [
                    { name: '@sharpening/css', outcome: 'skipped' },
                    { name: '@sharpening/scrollbar-toc', outcome: 'published' },
                    { name: '@sharpening/native', outcome: 'publish-failed', exitCode: 1 },
                    { name: '@sharpening/shadcn', outcome: 'not-run' },
                ],
                notices: [],
            }),
        ).toBe(
            [
                '## npm 게시',
                '',
                '- 태그: `v0.2.0`',
                '- 버전: `0.2.0`, dist-tag: `latest`',
                '',
                '| 패키지 | 결과 |',
                '| --- | --- |',
                '| `@sharpening/css@0.2.0` | 이미 게시된 버전이라 건너뜀 |',
                '| `@sharpening/scrollbar-toc@0.2.0` | 게시함 |',
                '| `@sharpening/native@0.2.0` | npm publish 실패 (exit 1) |',
                '| `@sharpening/shadcn@0.2.0` | 실행하지 않음(앞 패키지 실패) |',
            ].join('\n'),
        )
    })

    test('dry-run 은 태그가 없을 수 있고 변경 이력 안내를 끝에 붙인다', () => {
        expect(
            formatPublishSummary({
                mode: 'dry-run',
                gitTag: undefined,
                version: '1.0.0-rc.1',
                distTag: 'next',
                results: [{ name: '@sharpening/css', outcome: 'dry-run' }],
                notices: ['CHANGELOG.md 에 1.0.0-rc.1 섹션이 없습니다.'],
            }),
        ).toBe(
            [
                '## npm dry-run(게시하지 않음)',
                '',
                '- 태그: 없음',
                '- 버전: `1.0.0-rc.1`, dist-tag: `next`',
                '',
                '| 패키지 | 결과 |',
                '| --- | --- |',
                '| `@sharpening/css@1.0.0-rc.1` | dry-run 통과(게시하지 않음) |',
                '',
                '- 주의: CHANGELOG.md 에 1.0.0-rc.1 섹션이 없습니다.',
            ].join('\n'),
        )
    })

    test('조회 실패, 게시 실패, 실행하지 않음만 실패로 친다', () => {
        expect(
            hasPublishFailure([
                { name: 'a', outcome: 'published' },
                { name: 'b', outcome: 'skipped' },
                { name: 'c', outcome: 'dry-run' },
            ]),
        ).toBe(false)
        expect(hasPublishFailure([{ name: 'a', outcome: 'lookup-failed' }])).toBe(true)
        expect(hasPublishFailure([{ name: 'a', outcome: 'publish-failed', exitCode: 1 }])).toBe(true)
        expect(hasPublishFailure([{ name: 'a', outcome: 'not-run' }])).toBe(true)
    })
})

describe('게시 진행', () => {
    beforeEach(() => {
        spyOn(console, 'log').mockImplementation(() => undefined)
    })

    afterEach(() => {
        mock.restore()
    })

    test('실제 게시는 첫 실패에서 멈추고 뒤 패키지는 조회 · 게시 없이 실행하지 않음으로 적는다', async () => {
        const runners = createFakeRunners({ publishExitCodes: { [SCROLLBAR_TOC_TARBALL_SPEC]: PUBLISH_FAILURE_EXIT_CODE } })
        const results = await publishTarballs({ tarballs: PUBLISH_TARBALLS, version: '0.2.0', mode: 'publish', shouldProvenance: true, runners })

        expect(results).toEqual([
            { name: '@sharpening/css', outcome: 'published' },
            { name: '@sharpening/scrollbar-toc', outcome: 'publish-failed', exitCode: PUBLISH_FAILURE_EXIT_CODE },
            { name: '@sharpening/native', outcome: 'not-run' },
            { name: '@sharpening/shadcn', outcome: 'not-run' },
        ])
        expect(runners.runCaptured.mock.calls.map(([command]) => command[COMMAND_TARGET_INDEX])).toEqual([
            '@sharpening/css@0.2.0',
            '@sharpening/scrollbar-toc@0.2.0',
        ])
        expect(runners.runInherited.mock.calls.map(([command]) => command)).toEqual([
            ['npm', 'publish', TARBALL_SPEC, '--access', 'public', '--provenance'],
            ['npm', 'publish', SCROLLBAR_TOC_TARBALL_SPEC, '--access', 'public', '--provenance'],
        ])
    })

    test('실제 게시는 레지스트리 조회가 실패하면 그 자리에서 멈추고 npm publish 를 부르지 않는다', async () => {
        const runners = createFakeRunners({
            lookupOutputs: { '@sharpening/css@0.2.0': { exitCode: 1, stdout: '', stderr: 'npm error code ETIMEDOUT' } },
        })
        const results = await publishTarballs({ tarballs: PUBLISH_TARBALLS, version: '0.2.0', mode: 'publish', shouldProvenance: false, runners })

        expect(results.map(({ outcome }) => outcome)).toEqual(['lookup-failed', 'not-run', 'not-run', 'not-run'])
        expect(runners.runCaptured).toHaveBeenCalledTimes(1)
        expect(runners.runInherited).not.toHaveBeenCalled()
    })

    test('dry-run 은 실패한 패키지가 있어도 끝까지 돌고 모든 게시 명령 끝에 --dry-run 을 붙인다', async () => {
        const runners = createFakeRunners({ publishExitCodes: { [SCROLLBAR_TOC_TARBALL_SPEC]: PUBLISH_FAILURE_EXIT_CODE } })
        const results = await publishTarballs({ tarballs: PUBLISH_TARBALLS, version: '0.2.0', mode: 'dry-run', shouldProvenance: false, runners })

        expect(results.map(({ outcome }) => outcome)).toEqual(['dry-run', 'publish-failed', 'dry-run', 'dry-run'])
        expect(runners.runInherited.mock.calls.map(([command]) => command[COMMAND_TARGET_INDEX])).toEqual(
            PUBLISH_TARBALLS.map(({ tarballSpec }) => tarballSpec),
        )
        expect(runners.runInherited.mock.calls.every(([command]) => command.at(-1) === '--dry-run')).toBe(true)
    })

    test('이미 게시된 버전은 npm publish 를 부르지 않고 건너뛰고 나머지만 게시한다', async () => {
        const runners = createFakeRunners({ lookupOutputs: { '@sharpening/css@0.2.0': { exitCode: 0, stdout: '0.2.0\n', stderr: '' } } })
        const results = await publishTarballs({ tarballs: PUBLISH_TARBALLS, version: '0.2.0', mode: 'publish', shouldProvenance: false, runners })

        expect(results.map(({ outcome }) => outcome)).toEqual(['skipped', 'published', 'published', 'published'])
        expect(runners.runInherited.mock.calls.map(([command]) => command[COMMAND_TARGET_INDEX])).toEqual([
            SCROLLBAR_TOC_TARBALL_SPEC,
            NATIVE_TARBALL_SPEC,
            SHADCN_TARBALL_SPEC,
        ])
        expect(runners.runInherited.mock.calls.some(([command]) => command.includes('--dry-run'))).toBe(false)
    })

    test('프리릴리스 버전은 모든 게시 명령에 --tag next 를 붙인다', async () => {
        const runners = createFakeRunners({})
        await publishTarballs({ tarballs: PUBLISH_TARBALLS, version: '1.0.0-rc.1', mode: 'dry-run', shouldProvenance: false, runners })

        expect(runners.runInherited.mock.calls.map(([command]) => command.slice(-3))).toEqual(
            PUBLISH_TARBALLS.map(() => ['--tag', 'next', '--dry-run']),
        )
    })
})

describe('저장소의 게시 대상', () => {
    test('네 패키지가 모두 게시 순서에 있고 각 패키지는 의존하는 게시 대상보다 뒤에 온다', async () => {
        const manifests = await readPackManifests()
        const order = toPublishOrder(manifests).map(({ name }) => name)

        expect([...order].sort()).toEqual(PUBLISHED_PACKAGE_NAMES)
        manifests.forEach(({ name, dependencyNames }) => {
            dependencyNames
                .filter((dependencyName) => dependencyName !== name && order.includes(dependencyName))
                .forEach((dependencyName) => expect(order.indexOf(dependencyName)).toBeLessThan(order.indexOf(name)))
        })
        expect(order.indexOf('@sharpening/css')).toBeLessThan(order.indexOf('@sharpening/shadcn'))
        expect(order.indexOf('@sharpening/scrollbar-toc')).toBeLessThan(order.indexOf('@sharpening/shadcn'))
    })

    test('루트 · packages/* · apps/* 의 package.json 버전이 lockstep 이다', async () => {
        const workspacePackages = await loadWorkspacePackages()

        expect(workspacePackages.map(({ name }) => name)).toContain('@sharpening/showcase')
        expect(resolveReleaseVersion(workspacePackages)).toBe(workspacePackages[0]?.version ?? '')
    })
})
