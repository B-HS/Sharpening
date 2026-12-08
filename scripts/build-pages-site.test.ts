import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { realpathSync } from 'node:fs'
import { mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import {
    assemblePagesSite,
    createShowcaseExportEnv,
    decodeHtmlEntities,
    extractHtmlReferences,
    findTreeProblems,
    formatReferenceProblems,
    inspectReference,
    PAGES_BASE_PATH,
    PAGES_BASE_PATH_ENV,
    planSiteAssembly,
    REQUIRED_SITE_FILES,
    resolveSiteFile,
    SKILLS_BUNDLE_COMMIT_ENV,
    SKILLS_BUNDLE_SHA256_ENV,
    toPagePath,
    verifyPagesSite,
} from './build-pages-site'

const ROOT_DIR = path.resolve(import.meta.dir, '..')
const SITE_BASE_PATH_SOURCE = path.join(ROOT_DIR, 'apps', 'showcase', 'src', 'shared', 'constants', 'site-base-path.ts')
const SKILLS_BUNDLE_CONSTANT_SOURCE = path.join(ROOT_DIR, 'apps', 'showcase', 'src', 'entities', 'skills-bundle', 'skills-bundle.constant.ts')
const BUNDLE_COMMIT = 'a'.repeat(40)
const BUNDLE_SHA256 = 'b'.repeat(64)
const SKILLS_FILES = ['install.sh', 'manifest.json', 'manifest.txt', 'sharpening-skills.zip', 'sharpening-skills.zip.sha256']
const SITE_FILES = new Set([
    'index.html',
    '404.html',
    'components.html',
    'components/button.html',
    'components/button/__next._tree.txt',
    'guide/index.html',
    '_next/static/chunks/app.js',
    'install.sh',
])
const STALE_TEXT = 'stale output\n'
const ASSET_PATH = '_next/static/chunks/app.js'
const toPageHtml = (body: string) =>
    `<!DOCTYPE html><html><head><script src="/Sharpening/${ASSET_PATH}"></script></head><body>${body}<script>self.__next_f.push([1,"<a href='/raw-payload'>"])</script></body></html>`

let workRoot = ''

const writeTree = async (rootDir: string, files: Readonly<Record<string, string>>) => {
    await Promise.all(
        Object.entries(files).map(async ([filePath, content]) => {
            await mkdir(path.dirname(path.join(rootDir, filePath)), { recursive: true })
            await writeFile(path.join(rootDir, filePath), content)
        }),
    )
}

const createSources = async (showcaseFiles: Readonly<Record<string, string>>) => {
    const caseDir = await mkdtemp(path.join(workRoot, 'case-'))
    const showcaseOutDir = path.join(caseDir, 'out')
    const skillsDir = path.join(caseDir, 'skills-site')
    await writeTree(showcaseOutDir, showcaseFiles)
    await writeTree(skillsDir, Object.fromEntries(SKILLS_FILES.map((name) => [name, `${name}\n`])))

    return { caseDir, showcaseOutDir, skillsDir, outputDir: path.join(caseDir, 'pages-site') }
}

const VALID_SHOWCASE = {
    'index.html': toPageHtml(
        '<a href="/Sharpening">홈</a><a href="/Sharpening/components">컴포넌트</a><a href="https://b-hs.github.io/Sharpening/install.sh">설치</a>',
    ),
    '404.html': toPageHtml('<a href="/Sharpening/">메인</a>'),
    'components.html': toPageHtml('<a href="/Sharpening/components/button#props">버튼</a><a href="https://github.com/B-HS/Sharpening">GitHub</a>'),
    'components/button.html': toPageHtml('<a href="../components">목록</a><a href="mailto:ops@example.com">메일</a>'),
    'components/button/__next._tree.txt': 'tree\n',
    [ASSET_PATH]: 'console.log(1)\n',
}

beforeAll(async () => {
    workRoot = realpathSync(await mkdtemp(path.join(tmpdir(), 'sharpening-pages-site-')))
})

afterAll(async () => {
    if (workRoot !== '') {
        await rm(workRoot, { recursive: true, force: true })
    }
})

describe('HTML 참조 추출', () => {
    test('href · src · srcset 값을 문서 순서대로 엔터티를 풀어 돌려주고 script 안 문자열은 읽지 않는다', () => {
        const html = `<link rel="stylesheet" href="/Sharpening/a.css?x=1&amp;y=2"><a href='/b'>b</a><img srcset="/c.png 1x, /d.png 2x" src="/e.png"><script>self.__next_f.push([1,"<a href='/payload'>"])</script>`

        expect(extractHtmlReferences(html)).toEqual([
            { attribute: 'href', value: '/Sharpening/a.css?x=1&y=2' },
            { attribute: 'href', value: '/b' },
            { attribute: 'src', value: '/e.png' },
            { attribute: 'srcset', value: '/c.png' },
            { attribute: 'srcset', value: '/d.png' },
        ])
    })

    test('숫자 · 이름 엔터티를 풀고 모르는 엔터티는 그대로 둔다', () => {
        expect(decodeHtmlEntities('&amp;&lt;&gt;&quot;&apos;&#39;&#x2F;&copy;')).toBe(`&<>"''/&copy;`)
    })
})

describe('페이지 경로와 파일 해석', () => {
    test('HTML 파일은 GitHub Pages 가 서비스하는 경로로 바뀐다', () => {
        expect(toPagePath('index.html')).toBe('/Sharpening/')
        expect(toPagePath('components.html')).toBe('/Sharpening/components')
        expect(toPagePath('components/button.html')).toBe('/Sharpening/components/button')
        expect(toPagePath('guide/index.html')).toBe('/Sharpening/guide/')
    })

    test('정확한 파일, .html, 폴더의 index.html 순으로 찾고 끝 슬래시는 index.html 만 찾는다', () => {
        expect(resolveSiteFile('', SITE_FILES)).toBe('index.html')
        expect(resolveSiteFile('/', SITE_FILES)).toBe('index.html')
        expect(resolveSiteFile('/components', SITE_FILES)).toBe('components.html')
        expect(resolveSiteFile('/components/button', SITE_FILES)).toBe('components/button.html')
        expect(resolveSiteFile('/guide', SITE_FILES)).toBe('guide/index.html')
        expect(resolveSiteFile('/install.sh', SITE_FILES)).toBe('install.sh')
        expect(resolveSiteFile(`/${ASSET_PATH}`, SITE_FILES)).toBe(ASSET_PATH)
        expect(resolveSiteFile('/components/', SITE_FILES)).toBeUndefined()
        expect(resolveSiteFile('/missing', SITE_FILES)).toBeUndefined()
    })
})

describe('참조 검사', () => {
    test('다른 호스트, mailto · data, 해시만 있는 링크는 내부 참조가 아니다', () => {
        expect(
            ['https://github.com', 'mailto:ops@example.com', 'data:,', '#props', '', '//cdn.example.com/a.js'].map((value) =>
                inspectReference('index.html', value, SITE_FILES),
            ),
        ).toEqual(Array.from({ length: 6 }, () => ({ isInternal: false })))
    })

    test('접두어가 있고 사이트 파일로 해석되면 문제가 없다(쿼리 · 해시 무시, 같은 호스트 절대 주소, 상대 경로 포함)', () => {
        expect(
            [
                ['index.html', '/Sharpening'],
                ['index.html', '/Sharpening/components?tab=code#props'],
                ['index.html', 'https://b-hs.github.io/Sharpening/install.sh'],
                ['index.html', 'http://b-hs.github.io/Sharpening/install.sh'],
                ['components/button.html', '../components'],
                ['components.html', 'components/button'],
                ['404.html', `/Sharpening/${ASSET_PATH}`],
            ].map(([page, value]) => inspectReference(page ?? '', value ?? '', SITE_FILES)),
        ).toEqual(Array.from({ length: 7 }, () => ({ isInternal: true, problem: undefined })))
    })

    test('접두어 누락 · 대소문자 차이 · 없는 파일(http 표기 포함) · 404 페이지의 상대 경로 · 잘못된 퍼센트 인코딩은 문제다', () => {
        expect(
            [
                ['index.html', '/components'],
                ['index.html', '/sharpening/components'],
                ['index.html', 'https://b-hs.github.io/other/'],
                ['index.html', 'http://b-hs.github.io/components'],
                ['index.html', '/Sharpening/components/'],
                ['index.html', '/Sharpening/missing'],
                ['index.html', 'http://b-hs.github.io/Sharpening/nope'],
                ['404.html', 'components'],
                ['index.html', '/Sharpening/%E0%A4%A'],
            ].map(([page, value]) => inspectReference(page ?? '', value ?? '', SITE_FILES)),
        ).toEqual([
            { isInternal: true, problem: '사이트 경로 접두어(/Sharpening)가 없습니다' },
            { isInternal: true, problem: '사이트 경로 접두어(/Sharpening)가 없습니다' },
            { isInternal: true, problem: '사이트 경로 접두어(/Sharpening)가 없습니다' },
            { isInternal: true, problem: '사이트 경로 접두어(/Sharpening)가 없습니다' },
            { isInternal: true, problem: '사이트 안의 파일로 해석되지 않습니다' },
            { isInternal: true, problem: '사이트 안의 파일로 해석되지 않습니다' },
            { isInternal: true, problem: '사이트 안의 파일로 해석되지 않습니다' },
            { isInternal: true, problem: '404.html 는 어느 경로에서나 보이므로 상대 경로를 쓰지 않습니다' },
            { isInternal: true, problem: '경로의 퍼센트 인코딩을 풀 수 없습니다' },
        ])
    })

    test('같은 링크의 문제는 한 줄로 묶고 페이지 수와 첫 페이지를 적는다', () => {
        const problem = { attribute: 'href' as const, value: '/components', reason: '사이트 경로 접두어(/Sharpening)가 없습니다' }

        expect(
            formatReferenceProblems([
                { ...problem, page: 'index.html' },
                { ...problem, page: 'components.html' },
                { attribute: 'src', value: '/Sharpening/x.js', reason: '사이트 안의 파일로 해석되지 않습니다', page: 'index.html' },
            ]),
        ).toEqual([
            'href="/components": 사이트 경로 접두어(/Sharpening)가 없습니다 (페이지 2개, 예: index.html)',
            'src="/Sharpening/x.js": 사이트 안의 파일로 해석되지 않습니다 (페이지 1개, 예: index.html)',
        ])
    })
})

describe('조립 목록과 트리 검사', () => {
    test('쇼케이스 항목 다음에 skills 파일을 두고 이름이 겹치는 skills 파일을 따로 돌려준다', () => {
        expect(planSiteAssembly(['index.html', '_next', 'install.sh'], ['install.sh', 'manifest.txt'])).toEqual({
            entries: [
                { name: 'index.html', source: 'showcase' },
                { name: '_next', source: 'showcase' },
                { name: 'install.sh', source: 'showcase' },
                { name: 'manifest.txt', source: 'skills' },
            ],
            collisions: ['install.sh'],
        })
    })

    test('심볼릭 링크 · 특수 파일 · 숨김 항목 · 빠진 필수 파일 · _next/static 없음을 모두 적는다', () => {
        expect(
            findTreeProblems(
                [
                    { path: 'index.html', kind: 'file' },
                    { path: 'link.html', kind: 'symlink' },
                    { path: 'fifo', kind: 'other' },
                    { path: 'components/.DS_Store', kind: 'file' },
                ],
                [...REQUIRED_SITE_FILES, 'install.sh'],
            ),
        ).toEqual([
            '심볼릭 링크는 Pages 아티팩트에 넣을 수 없습니다: link.html',
            '일반 파일이나 폴더가 아닌 항목입니다: fifo',
            '숨김 항목은 Pages 아티팩트에서 빠집니다: components/.DS_Store',
            '필수 파일이 없습니다: 404.html',
            '필수 파일이 없습니다: install.sh',
            '_next/static/ 아래 자산 파일이 없습니다.',
        ])
    })
})

describe('사이트 조립과 검사', () => {
    test('쇼케이스 내보내기와 skills 파일 5개를 한 폴더에 합치고 문제 없이 검사를 통과한다', async () => {
        const sources = await createSources(VALID_SHOWCASE)
        await writeTree(sources.outputDir, { 'stale.txt': STALE_TEXT })

        await assemblePagesSite({ ...sources, skillsFiles: SKILLS_FILES })
        const report = await verifyPagesSite(sources.outputDir, [...REQUIRED_SITE_FILES, ...SKILLS_FILES])

        expect((await readdir(sources.outputDir)).sort()).toEqual(
            ['404.html', '_next', 'components', 'components.html', 'index.html', ...SKILLS_FILES].sort(),
        )
        expect(await readFile(path.join(sources.outputDir, 'install.sh'), 'utf8')).toBe('install.sh\n')
        expect(report.treeProblems).toEqual([])
        expect(report.referenceProblems).toEqual([])
        expect({ fileCount: report.fileCount, pageCount: report.pageCount, internalReferenceCount: report.internalReferenceCount }).toEqual({
            fileCount: 11,
            pageCount: 4,
            internalReferenceCount: 10,
        })
    })

    test('깨진 내부 링크와 접두어 누락은 페이지와 함께 보고한다', async () => {
        const sources = await createSources({
            ...VALID_SHOWCASE,
            'components.html': toPageHtml('<a href="/components/button">버튼</a><a href="/Sharpening/components/missing">없음</a>'),
        })

        await assemblePagesSite({ ...sources, skillsFiles: SKILLS_FILES })
        const report = await verifyPagesSite(sources.outputDir, [...REQUIRED_SITE_FILES, ...SKILLS_FILES])

        expect(report.referenceProblems).toEqual([
            { attribute: 'href', value: '/components/button', page: 'components.html', reason: '사이트 경로 접두어(/Sharpening)가 없습니다' },
            { attribute: 'href', value: '/Sharpening/components/missing', page: 'components.html', reason: '사이트 안의 파일로 해석되지 않습니다' },
        ])
    })

    test('쇼케이스 결과의 심볼릭 링크는 트리 검사에서 걸린다', async () => {
        const sources = await createSources(VALID_SHOWCASE)
        await symlink('index.html', path.join(sources.showcaseOutDir, 'alias.html'))

        await assemblePagesSite({ ...sources, skillsFiles: SKILLS_FILES })
        const report = await verifyPagesSite(sources.outputDir, [...REQUIRED_SITE_FILES, ...SKILLS_FILES])

        expect(report.treeProblems).toEqual(['심볼릭 링크는 Pages 아티팩트에 넣을 수 없습니다: alias.html'])
    })

    test('skills 파일 이름이 쇼케이스 결과와 겹치면 출력 폴더를 건드리지 않고 실패한다', async () => {
        const sources = await createSources({ ...VALID_SHOWCASE, 'manifest.json': '{}\n' })
        await writeTree(sources.outputDir, { 'stale.txt': STALE_TEXT })

        await expect(assemblePagesSite({ ...sources, skillsFiles: SKILLS_FILES })).rejects.toThrow('겹칩니다: manifest.json')
        expect(await readdir(sources.outputDir)).toEqual(['stale.txt'])
    })

    test('출력 폴더가 원본 폴더와 같거나 그 상위면 지우지 않고 실패한다', async () => {
        const sources = await createSources(VALID_SHOWCASE)

        await expect(assemblePagesSite({ ...sources, outputDir: sources.caseDir, skillsFiles: SKILLS_FILES })).rejects.toThrow(
            '원본 폴더와 같거나 그 상위',
        )
        await expect(assemblePagesSite({ ...sources, outputDir: sources.skillsDir, skillsFiles: SKILLS_FILES })).rejects.toThrow(
            '원본 폴더와 같거나 그 상위',
        )
        expect((await readdir(sources.skillsDir)).sort()).toEqual([...SKILLS_FILES].sort())
    })
})

describe('쇼케이스 설정 연결', () => {
    test('쇼케이스의 경로 접두어 상수는 이 스크립트가 넘기는 환경 변수를 그대로 읽는다', async () => {
        expect(await readFile(SITE_BASE_PATH_SOURCE, 'utf8')).toContain(`process.env.${PAGES_BASE_PATH_ENV}`)
    })

    test('내보내기 빌드 환경은 경로 접두어와 같은 사이트 skills 묶음의 커밋 · zip SHA-256 을 담고 쇼케이스 상수가 그 이름을 읽는다', async () => {
        expect(createShowcaseExportEnv({ commit: BUNDLE_COMMIT, zip: { sha256: BUNDLE_SHA256, bytes: 1 } })).toEqual({
            [PAGES_BASE_PATH_ENV]: PAGES_BASE_PATH,
            [SKILLS_BUNDLE_COMMIT_ENV]: BUNDLE_COMMIT,
            [SKILLS_BUNDLE_SHA256_ENV]: BUNDLE_SHA256,
        })

        const constantSource = await readFile(SKILLS_BUNDLE_CONSTANT_SOURCE, 'utf8')
        expect(constantSource).toContain(`process.env.${SKILLS_BUNDLE_COMMIT_ENV}`)
        expect(constantSource).toContain(`process.env.${SKILLS_BUNDLE_SHA256_ENV}`)
    })
})
