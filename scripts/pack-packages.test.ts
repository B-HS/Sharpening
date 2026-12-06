import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { isRecord } from './lib/is-record'
import { isStringArray, isStringRecord } from './lib/json-guards'
import {
    countTarballFiles,
    formatByteSize,
    formatPackSummary,
    PACK_OUTPUT_DIR,
    readPackManifests,
    selectTarballFileNames,
    toPackStages,
    toTarballFileName,
    type PackManifest,
} from './pack-packages'

const ROOT_DIR = path.resolve(import.meta.dir, '..')
const REPOSITORY_URL = 'git+https://github.com/B-HS/Sharpening.git'
const HOMEPAGE_URL = 'https://github.com/B-HS/Sharpening#readme'
const ISSUES_URL = 'https://github.com/B-HS/Sharpening/issues'
const LICENSE_ID = 'MIT'
const AUTHOR_NAME = 'Hyunseok Byun'
const LICENSE_TITLE = 'MIT License'
const COPYRIGHT_YEAR_PATTERN = /^Copyright \(c\) \d{4} /m
const COPYRIGHT_YEAR_PLACEHOLDER = 'Copyright (c) <year> '
const PUBLISH_ACCESS = 'public'
const POSIX_SEPARATOR = '/'
const PUBLISHED_PACKAGE_NAMES = ['@sharpening/css', '@sharpening/native', '@sharpening/scrollbar-toc', '@sharpening/shadcn']
const SHADCN_PACKAGE_NAME = '@sharpening/shadcn'
const SHADCN_WORKSPACE_PEER_NAMES = ['@sharpening/css', '@sharpening/scrollbar-toc'] as const
const TARBALL_ROOT = 'package/'
const TARBALL_ROOT_FILES = ['package.json', 'LICENSE', 'README.md']
const DEPENDENCY_FIELDS = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'] as const
const WORKSPACE_PROTOCOL = 'workspace:'
const PACK_TIMEOUT_MS = 120_000

const parseManifest = (source: string) => {
    const parsed: unknown = JSON.parse(source)

    if (!isRecord(parsed)) {
        throw new Error('package.json 이 객체가 아닙니다')
    }

    return parsed
}

const readSourceManifests = async () =>
    Promise.all(
        (await readPackManifests()).map(async ({ directory, name }) => ({
            directory,
            name,
            manifest: parseManifest(await readFile(path.join(directory, 'package.json'), 'utf8')),
        })),
    )

const packWithoutScripts = async ({ directory, name }: Pick<PackManifest, 'directory' | 'name'>, outputDir: string) => {
    const pack = Bun.spawn([process.execPath, 'pm', 'pack', '--ignore-scripts', '--quiet', '--destination', outputDir], {
        cwd: directory,
        stdout: 'pipe',
        stderr: 'pipe',
    })
    const [exitCode, stdout, stderr] = await Promise.all([pack.exited, new Response(pack.stdout).text(), new Response(pack.stderr).text()])

    if (exitCode !== 0) {
        throw new Error(`${name} pack 실패 (exit ${exitCode})\n${stdout}${stderr}`)
    }

    const files = await new Bun.Archive(await Bun.file(stdout.trim()).bytes()).files()
    const manifestFile = files.get(`${TARBALL_ROOT}package.json`)

    if (manifestFile === undefined) {
        throw new Error(`${name} tarball 에 package.json 이 없습니다`)
    }

    return { name, entryNames: [...files.keys()], manifest: parseManifest(await manifestFile.text()) }
}

describe('tarball 파일 이름', () => {
    test('스코프 패키지는 @ 를 빼고 / 를 - 로 바꾼 뒤 버전을 붙인다', () => {
        expect(toTarballFileName('@sharpening/css', '0.1.0')).toBe('sharpening-css-0.1.0.tgz')
        expect(toTarballFileName('@sharpening/shadcn', '1.2.3-rc.1')).toBe('sharpening-shadcn-1.2.3-rc.1.tgz')
    })

    test('스코프가 없는 패키지는 이름 그대로 쓴다', () => {
        expect(toTarballFileName('sharpening', '0.1.0')).toBe('sharpening-0.1.0.tgz')
    })
})

describe('이전 tarball 선택', () => {
    test('.tgz 로 끝나는 파일만 지울 대상으로 고른다', () => {
        expect(selectTarballFileNames(['sharpening-css-0.1.0.tgz', 'README.md', 'notes.tgz.txt', 'sharpening-native-0.0.9.tgz'])).toEqual([
            'sharpening-css-0.1.0.tgz',
            'sharpening-native-0.0.9.tgz',
        ])
    })

    test('대상이 없으면 빈 배열을 돌려준다', () => {
        expect(selectTarballFileNames([])).toEqual([])
        expect(selectTarballFileNames(['.gitkeep'])).toEqual([])
    })
})

describe('요약 출력', () => {
    test('크기를 KiB 와 바이트로 함께 적는다', () => {
        expect(formatByteSize(12180)).toBe('11.9 KiB (12180 bytes)')
        expect(formatByteSize(0)).toBe('0.0 KiB (0 bytes)')
    })

    test('패키지마다 저장소 기준 경로, 크기, 파일 수를 한 줄로 적는다', () => {
        const summary = formatPackSummary([
            { name: '@sharpening/css', filePath: path.join(PACK_OUTPUT_DIR, 'sharpening-css-0.1.0.tgz'), byteSize: 2048, fileCount: 7 },
        ])

        expect(summary).toEqual(['@sharpening/css: dist/packages/sharpening-css-0.1.0.tgz | 2.0 KiB (2048 bytes) | 파일 7개'])
    })

    test('기본 출력 디렉터리는 저장소 루트의 dist/packages 다', () => {
        expect(path.relative(ROOT_DIR, PACK_OUTPUT_DIR)).toBe(path.join('dist', 'packages'))
    })
})

describe('tarball 파일 수', () => {
    test('gzip tarball 안의 파일 항목 수를 센다', async () => {
        const archive = new Bun.Archive(
            { 'package/package.json': '{}', 'package/dist/index.js': 'export {}', 'package/theme.css': ':root{}' },
            { compress: 'gzip' },
        )

        expect(await countTarballFiles(await archive.bytes())).toBe(3)
    })
})

describe('묶음 순서', () => {
    const readStageNames = (stages: ReturnType<typeof toPackStages<{ name: string; dependencyNames: readonly string[] }>>) =>
        stages.map((stage) => stage.map((manifest) => manifest.name))

    test('의존하는 패키지가 먼저 묶인 뒤에 묶고 서로 의존하지 않는 패키지는 같은 단계에 둔다', () => {
        const stages = toPackStages([
            { name: '@sharpening/css', dependencyNames: [] },
            { name: '@sharpening/scrollbar-toc', dependencyNames: ['@happy-dom/global-registrator'] },
            { name: '@sharpening/shadcn', dependencyNames: ['@sharpening/css', '@sharpening/scrollbar-toc', 'react', '@sharpening/css'] },
            { name: '@sharpening/native', dependencyNames: ['react'] },
        ])

        expect(readStageNames(stages)).toEqual([['@sharpening/css', '@sharpening/scrollbar-toc', '@sharpening/native'], ['@sharpening/shadcn']])
    })

    test('의존이 이어지면 단계도 이어진다', () => {
        const stages = toPackStages([
            { name: 'c', dependencyNames: ['b'] },
            { name: 'b', dependencyNames: ['a'] },
            { name: 'a', dependencyNames: [] },
        ])

        expect(readStageNames(stages)).toEqual([['a'], ['b'], ['c']])
    })

    test('서로 의존하는 패키지는 예외를 던진다', () => {
        expect(() =>
            toPackStages([
                { name: 'a', dependencyNames: ['b'] },
                { name: 'b', dependencyNames: ['a'] },
            ]),
        ).toThrow('패키지 의존이 순환합니다: a, b')
    })

    test('저장소의 네 패키지를 모두 묶고 @sharpening/shadcn 은 @sharpening/css 와 @sharpening/scrollbar-toc 다음 단계에 묶는다', async () => {
        const stageIndexByName = new Map(
            toPackStages(await readPackManifests()).flatMap((stage, stageIndex) => stage.map((manifest) => [manifest.name, stageIndex] as const)),
        )

        expect([...stageIndexByName.keys()].sort()).toEqual([
            '@sharpening/css',
            '@sharpening/native',
            '@sharpening/scrollbar-toc',
            '@sharpening/shadcn',
        ])
        expect(stageIndexByName.get('@sharpening/shadcn')).toBeGreaterThan(
            stageIndexByName.get('@sharpening/scrollbar-toc') ?? Number.POSITIVE_INFINITY,
        )
        expect(stageIndexByName.get('@sharpening/shadcn')).toBeGreaterThan(stageIndexByName.get('@sharpening/css') ?? Number.POSITIVE_INFINITY)
    })
})

describe('게시 메타데이터', () => {
    test('네 패키지 모두 private 이 아니고 MIT 라이선스, 작성자, 공개 게시 설정, 저장소 위치를 선언한다', async () => {
        const sources = await readSourceManifests()

        expect(
            sources.map(({ name, manifest }) => ({
                name,
                isPrivate: manifest.private,
                license: manifest.license,
                author: manifest.author,
                publishConfig: manifest.publishConfig,
                repository: manifest.repository,
                homepage: manifest.homepage,
                bugs: manifest.bugs,
            })),
        ).toEqual(
            sources.map(({ name, directory }) => ({
                name,
                isPrivate: undefined,
                license: LICENSE_ID,
                author: AUTHOR_NAME,
                publishConfig: { access: PUBLISH_ACCESS },
                repository: { type: 'git', url: REPOSITORY_URL, directory: path.relative(ROOT_DIR, directory).split(path.sep).join(POSIX_SEPARATOR) },
                homepage: HOMEPAGE_URL,
                bugs: { url: ISSUES_URL },
            })),
        )
        expect(sources.map(({ name }) => name).sort()).toEqual(PUBLISHED_PACKAGE_NAMES)
    })

    test('네 패키지 모두 비어 있지 않은 설명과 키워드를 갖는다', async () => {
        const incomplete = (await readSourceManifests())
            .filter(
                ({ manifest }) =>
                    typeof manifest.description !== 'string' ||
                    manifest.description.trim() === '' ||
                    !isStringArray(manifest.keywords) ||
                    manifest.keywords.length === 0,
            )
            .map(({ name }) => name)

        expect(incomplete).toEqual([])
    })

    test('루트와 네 패키지의 LICENSE 는 연도만 다른 같은 MIT 전문이다', async () => {
        const directories = [ROOT_DIR, ...(await readPackManifests()).map(({ directory }) => directory)]
        const licenses = await Promise.all(
            directories.map(async (directory) =>
                (await readFile(path.join(directory, 'LICENSE'), 'utf8')).replace(COPYRIGHT_YEAR_PATTERN, COPYRIGHT_YEAR_PLACEHOLDER).trimEnd(),
            ),
        )

        expect(licenses[0]?.startsWith(LICENSE_TITLE)).toBe(true)
        expect(licenses[0]).toContain(COPYRIGHT_YEAR_PLACEHOLDER)
        expect(new Set(licenses).size).toBe(1)
    })

    test('네 패키지의 README.md 는 패키지 이름을 제목으로 시작한다', async () => {
        const titles = await Promise.all(
            (await readPackManifests()).map(async ({ directory, name }) => ({
                name,
                title: (await readFile(path.join(directory, 'README.md'), 'utf8')).split('\n')[0],
            })),
        )

        expect(titles).toEqual(titles.map(({ name }) => ({ name, title: `# ${name}` })))
    })
})

describe('게시 대상 tarball', () => {
    let workDir = ''
    let tarballs: Awaited<ReturnType<typeof packWithoutScripts>>[] = []

    beforeAll(async () => {
        workDir = await mkdtemp(path.join(tmpdir(), 'sp-pack-metadata-'))
        tarballs = await Promise.all((await readPackManifests()).map((manifest) => packWithoutScripts(manifest, workDir)))
    }, PACK_TIMEOUT_MS)

    afterAll(async () => {
        if (workDir) await rm(workDir, { recursive: true, force: true })
    })

    test('네 패키지의 tarball 마다 package.json, LICENSE, README.md 가 들어 있다', () => {
        expect(
            tarballs.map(({ name, entryNames }) => ({
                name,
                rootFiles: TARBALL_ROOT_FILES.filter((fileName) => entryNames.includes(`${TARBALL_ROOT}${fileName}`)),
            })),
        ).toEqual(tarballs.map(({ name }) => ({ name, rootFiles: TARBALL_ROOT_FILES })))
        expect(tarballs.map(({ name }) => name).sort()).toEqual(PUBLISHED_PACKAGE_NAMES)
    })

    test('tarball 의 package.json 에는 private 과 workspace: 범위가 없다', () => {
        const privateNames = tarballs.filter(({ manifest }) => manifest.private !== undefined).map(({ name }) => name)
        const workspaceRanges = tarballs.flatMap(({ name, manifest }) =>
            DEPENDENCY_FIELDS.flatMap((field) => {
                const dependencies = manifest[field]

                return isStringRecord(dependencies)
                    ? Object.entries(dependencies)
                          .filter(([, range]) => range.startsWith(WORKSPACE_PROTOCOL))
                          .map(([dependencyName, range]) => `${name} ${field} ${dependencyName}@${range}`)
                    : []
            }),
        )

        expect(privateNames).toEqual([])
        expect(workspaceRanges).toEqual([])
    })

    test('@sharpening/shadcn tarball 은 워크스페이스 peer 를 자기 버전의 캐럿 범위로 싣는다', () => {
        const shadcn = tarballs.find(({ name }) => name === SHADCN_PACKAGE_NAME)
        const peerDependencies = shadcn?.manifest.peerDependencies

        if (shadcn === undefined || !isStringRecord(peerDependencies) || typeof shadcn.manifest.version !== 'string') {
            throw new Error('@sharpening/shadcn tarball 의 version 과 peerDependencies 를 읽지 못했습니다')
        }

        expect(SHADCN_WORKSPACE_PEER_NAMES.map((peerName) => peerDependencies[peerName])).toEqual(
            SHADCN_WORKSPACE_PEER_NAMES.map(() => `^${shadcn.manifest.version}`),
        )
    })
})
