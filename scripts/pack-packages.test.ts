import { describe, expect, test } from 'bun:test'
import path from 'node:path'
import { countTarballFiles, formatByteSize, formatPackSummary, PACK_OUTPUT_DIR, selectTarballFileNames, toTarballFileName } from './pack-packages'

const ROOT_DIR = path.resolve(import.meta.dir, '..')

describe('tarball 파일 이름', () => {
    test('스코프 패키지는 @ 를 빼고 / 를 - 로 바꾼 뒤 버전을 붙인다', () => {
        expect(toTarballFileName('@sharpning/css', '0.1.0')).toBe('sharpning-css-0.1.0.tgz')
        expect(toTarballFileName('@sharpning/shadcn', '1.2.3-rc.1')).toBe('sharpning-shadcn-1.2.3-rc.1.tgz')
    })

    test('스코프가 없는 패키지는 이름 그대로 쓴다', () => {
        expect(toTarballFileName('sharpning', '0.1.0')).toBe('sharpning-0.1.0.tgz')
    })
})

describe('이전 tarball 선택', () => {
    test('.tgz 로 끝나는 파일만 지울 대상으로 고른다', () => {
        expect(selectTarballFileNames(['sharpning-css-0.1.0.tgz', 'README.md', 'notes.tgz.txt', 'sharpning-native-0.0.9.tgz'])).toEqual([
            'sharpning-css-0.1.0.tgz',
            'sharpning-native-0.0.9.tgz',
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
            { name: '@sharpning/css', filePath: path.join(PACK_OUTPUT_DIR, 'sharpning-css-0.1.0.tgz'), byteSize: 2048, fileCount: 7 },
        ])

        expect(summary).toEqual(['@sharpning/css: dist/packages/sharpning-css-0.1.0.tgz | 2.0 KiB (2048 bytes) | 파일 7개'])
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
