import { describe, expect, test } from 'bun:test'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import {
    EXPECTED_NATIVE_BACKGROUND,
    extractStylesheetHrefs,
    inspectBuiltCss,
    inspectRenderedHtml,
    PACKAGE_ONLY_CLASSES,
    parseSmokeArgs,
    REQUIRED_DATA_SLOTS,
    toCssClassSelector,
} from './consumer-smoke'
import { collectFiles } from './lib/collect-files'
import { isRecord } from './lib/is-record'
import { isStringRecord } from './lib/json-guards'

const ROOT_DIR = path.resolve(import.meta.dir, '..')
const FIXTURE_DIR = path.join(ROOT_DIR, 'fixtures', 'consumer-next')
const SHOWCASE_PINNED_DEPENDENCIES = ['next', 'react', 'react-dom', 'tailwindcss', '@tailwindcss/postcss', 'typescript'] as const
const TARBALL_PACKAGE_DIRS = ['css', 'scrollbar-toc', 'shadcn', 'native'] as const
const APP_DECLARED_PEERS = new Set(['react', 'react-dom'])
const LOCAL_SPEC_PATTERN = /^(?:workspace|file|link|portal):/
const ADAPTER_CSS_BLOCK_PATTERN = /```css\n([\s\S]*?)```/

const VALID_CSS = [
    ':root{--sp-background:#0e0e0e;--sp-primary:#fff;--sp-radius-control:2px}',
    '[data-radius=sharp]{--sp-radius-control:0px}',
    ...PACKAGE_ONLY_CLASSES.map((className) => `${toCssClassSelector(className)}{color:red}`),
].join('')

const createHtml = (slots: readonly string[], nativeBackground: string = EXPECTED_NATIVE_BACKGROUND) =>
    `<html><body>${slots.map((slot) => `<div data-slot="${slot}"></div>`).join('')}<dd data-native-token="background">${nativeBackground}</dd></body></html>`

const readManifestDependencies = async (manifestPath: string) => {
    const parsed: unknown = JSON.parse(await readFile(manifestPath, 'utf8'))
    if (!isRecord(parsed)) {
        throw new Error(`${manifestPath} 가 JSON 객체가 아닙니다.`)
    }
    const [dependencies = {}, devDependencies = {}, peers = {}] = [parsed.dependencies, parsed.devDependencies, parsed.peerDependencies].map(
        (field) => (isStringRecord(field) ? field : {}),
    )

    return { all: { ...dependencies, ...devDependencies }, peers }
}

describe('Tailwind 클래스 선택자 이스케이프', () => {
    test('식별자 밖의 문자를 역슬래시로 이스케이프한다', () => {
        expect(toCssClassSelector('rounded-[var(--sp-radius-control)]')).toBe('.rounded-\\[var\\(--sp-radius-control\\)\\]')
        expect(toCssClassSelector('pointer-coarse:after:size-(--sp-dim-touch-min)')).toBe('.pointer-coarse\\:after\\:size-\\(--sp-dim-touch-min\\)')
        expect(toCssClassSelector('h-8')).toBe('.h-8')
    })
})

describe('빌드된 CSS 검사', () => {
    test('전용 유틸리티, 토큰, sharp 규칙이 모두 있으면 문제가 없다', () => {
        expect(inspectBuiltCss(VALID_CSS)).toEqual([])
    })

    test('sharp 규칙은 따옴표가 있든 없든 인정한다', () => {
        const quoted = VALID_CSS.replace('[data-radius=sharp]', "[data-radius='sharp']")

        expect(inspectBuiltCss(quoted)).toEqual([])
        expect(inspectBuiltCss(VALID_CSS.replace('[data-radius=sharp]', '[data-radius="sharp"]'))).toEqual([])
    })

    test('패키지 전용 유틸리티가 없으면 @source 스캔 실패로 보고한다', () => {
        const [firstClass] = PACKAGE_ONLY_CLASSES
        const problems = inspectBuiltCss(VALID_CSS.replace(toCssClassSelector(firstClass), '.other'))

        expect(problems).toEqual([`패키지 컴포넌트 전용 유틸리티 '${firstClass}' 가 생성되지 않았습니다(@source 스캔 실패).`])
    })

    test('검사 대상을 CSS 에 없는 클래스로 바꾸면 실패한다', () => {
        expect(inspectBuiltCss(VALID_CSS, ['not-generated-[1px]'])).toHaveLength(1)
    })

    test('토큰 정의와 sharp 규칙이 빠지면 각각 보고한다', () => {
        const problems = inspectBuiltCss(PACKAGE_ONLY_CLASSES.map((className) => `${toCssClassSelector(className)}{}`).join(''))

        expect(problems).toEqual([
            '토큰 --sp-background 정의가 없습니다.',
            '토큰 --sp-primary 정의가 없습니다.',
            '토큰 --sp-radius-control 정의가 없습니다.',
            "data-radius='sharp' 규칙이 없습니다.",
        ])
    })

    test('var() 로 참조만 하고 정의하지 않은 토큰은 정의로 치지 않는다', () => {
        const referencedOnly = VALID_CSS.replace('--sp-primary:#fff;', '').concat('.x{color:var(--sp-primary)}')

        expect(inspectBuiltCss(referencedOnly)).toEqual(['토큰 --sp-primary 정의가 없습니다.'])
    })
})

describe('서버 렌더링 HTML 검사', () => {
    test('필수 data-slot 과 네이티브 토큰 값이 있으면 문제가 없다', () => {
        expect(inspectRenderedHtml(createHtml(REQUIRED_DATA_SLOTS))).toEqual([])
    })

    test('빠진 data-slot 을 하나씩 보고한다', () => {
        const problems = inspectRenderedHtml(createHtml(REQUIRED_DATA_SLOTS.filter((slot) => slot !== 'dialog-trigger')))

        expect(problems).toEqual(['data-slot="dialog-trigger" 마크업이 없습니다.'])
    })

    test('네이티브 토큰 값이 다르면 보고한다', () => {
        expect(inspectRenderedHtml(createHtml(REQUIRED_DATA_SLOTS, '#123456'))).toEqual([
            `@sharpening/native/tokens 값 ${EXPECTED_NATIVE_BACKGROUND} 이 서버 렌더링되지 않았습니다.`,
        ])
    })

    test('Next.js 가 링크한 CSS 경로를 뽑는다', () => {
        const html = '<link rel="stylesheet" href="/_next/static/css/abc.css" data-precedence="next"/><link href="/favicon.ico"/>'

        expect(extractStylesheetHrefs(html)).toEqual(['/_next/static/css/abc.css'])
        expect(extractStylesheetHrefs('<html></html>')).toEqual([])
    })
})

describe('스모크 인자', () => {
    test('인자가 없으면 저장소 템플릿을 쓴다', () => {
        expect(parseSmokeArgs([])).toEqual({ templateDir: FIXTURE_DIR })
    })

    test('--template 으로 다른 템플릿을 절대 경로로 지정한다', () => {
        expect(parseSmokeArgs(['--template=/tmp/broken'])).toEqual({ templateDir: path.resolve('/tmp/broken') })
    })

    test('알 수 없는 인자, 중복, 빈 값은 거부한다', () => {
        expect(() => parseSmokeArgs(['--keep'])).toThrow('알 수 없는 인자입니다: --keep')
        expect(() => parseSmokeArgs(['--template=/a', '--template=/b'])).toThrow('--template 은 한 번만 지정할 수 있습니다.')
        expect(() => parseSmokeArgs(['--template='])).toThrow('--template 값이 비어 있습니다.')
    })
})

describe('소비자 템플릿 계약', () => {
    test('공통 의존성 버전은 쇼케이스 package.json 과 같다', async () => {
        const [fixture, showcase] = await Promise.all([
            readManifestDependencies(path.join(FIXTURE_DIR, 'package.json')),
            readManifestDependencies(path.join(ROOT_DIR, 'apps', 'showcase', 'package.json')),
        ])

        SHOWCASE_PINNED_DEPENDENCIES.forEach((name) => {
            expect({ name, spec: fixture.all[name] }).toEqual({ name, spec: showcase.all[name] })
        })
    })

    test('react 와 react-dom 을 제외한 tarball 패키지의 peer 는 직접 선언하지 않고 tarball 설치의 자동 설치에 맡긴다', async () => {
        const [fixture, ...packages] = await Promise.all([
            readManifestDependencies(path.join(FIXTURE_DIR, 'package.json')),
            ...TARBALL_PACKAGE_DIRS.map((packageDir) => readManifestDependencies(path.join(ROOT_DIR, 'packages', packageDir, 'package.json'))),
        ])
        const autoInstalledPeers = [...new Set(packages.flatMap(({ peers }) => Object.keys(peers)))].filter(
            (name) => !name.startsWith('@sharpening/') && !APP_DECLARED_PEERS.has(name),
        )

        expect(autoInstalledPeers).toContain('tailwind-merge')
        expect(autoInstalledPeers).toContain('react-native')
        expect(autoInstalledPeers.filter((name) => name in fixture.all)).toEqual([])
    })

    test('저장소 내부 경로를 참조하지 않는다', async () => {
        const fixture = await readManifestDependencies(path.join(FIXTURE_DIR, 'package.json'))
        const files = await collectFiles(FIXTURE_DIR)
        const sources = await Promise.all(files.map(async (filePath) => ({ filePath, content: await readFile(filePath, 'utf8') })))

        expect(Object.entries(fixture.all).filter(([, spec]) => LOCAL_SPEC_PATTERN.test(spec))).toEqual([])
        expect(Object.keys(fixture.all).filter((name) => name.startsWith('@sharpening/'))).toEqual([])
        expect(sources.filter(({ content }) => /transpilePackages|"paths"|\.\.\/\.\.\//.test(content)).map(({ filePath }) => filePath)).toEqual([])
    })

    test('패키지 전용 유틸리티는 템플릿 소스에 없어 @source 스캔의 증거가 된다', async () => {
        const files = await collectFiles(FIXTURE_DIR)
        const contents = await Promise.all(files.map((filePath) => readFile(filePath, 'utf8')))

        PACKAGE_ONLY_CLASSES.forEach((className) => {
            expect({ className, isInTemplate: contents.some((content) => content.includes(className)) }).toEqual({ className, isInTemplate: false })
        })
    })

    test('globals.css 는 Next.js 어댑터 문서의 import 블록과 같다', async () => {
        const [globalsCss, adapterDoc] = await Promise.all([
            readFile(path.join(FIXTURE_DIR, 'src', 'app', 'globals.css'), 'utf8'),
            readFile(path.join(ROOT_DIR, 'docs', 'adapters', 'nextjs-shadcn.md'), 'utf8'),
        ])

        const documentedImports = ADAPTER_CSS_BLOCK_PATTERN.exec(adapterDoc)?.[1]

        expect(documentedImports).toBeString()
        expect(globalsCss).toBe(documentedImports ?? '')
    })
})
