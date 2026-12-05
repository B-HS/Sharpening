import { describe, expect, test } from 'bun:test'
import path from 'node:path'
import {
    countTarballFiles,
    formatByteSize,
    formatPackSummary,
    PACK_OUTPUT_DIR,
    readPackManifests,
    selectTarballFileNames,
    toPackStages,
    toTarballFileName,
} from './pack-packages'

const ROOT_DIR = path.resolve(import.meta.dir, '..')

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
