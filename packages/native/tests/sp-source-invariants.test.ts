import { describe, expect, test } from 'bun:test'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'

const PACKAGE_DIR = path.resolve(import.meta.dir, '..')
const COMPONENTS_DIR = path.join(PACKAGE_DIR, 'components')
const STYLES_DIR = path.join(PACKAGE_DIR, 'styles')
const THEME_PROVIDER_FILE = 'sp-theme-provider.tsx'

const PRIMITIVE_FILES = ['sp-button.tsx', 'sp-card.tsx', 'sp-input.tsx', 'sp-badge.tsx', 'sp-section-row.tsx', 'sp-tabs.tsx', 'sp-empty.tsx'] as const
const INTERACTIVE_FILES = ['sp-button.tsx', 'sp-input.tsx', 'sp-section-row.tsx', 'sp-tabs.tsx'] as const
const HIT_SLOP_FILES = ['sp-button.tsx', 'sp-tabs.tsx'] as const
const ROLE_FILES = ['sp-button.tsx', 'sp-tabs.tsx'] as const
const SINGLE_LINE_LABEL_FILES = ['sp-button.tsx', 'sp-badge.tsx', 'sp-tabs.tsx'] as const
const INPUT_FILE = 'sp-input.tsx'
const TABS_FILE = 'sp-tabs.tsx'

const RAW_COLOR_PATTERN = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch)\(/
const SHADOW_PROPERTY_PATTERN = /\b(?:shadow[A-Z]\w*|boxShadow|elevation)\s*:/
const SPRING_MOTION_PATTERN = /\b(?:Animated\.spring|LayoutAnimation|withSpring)\b/
const INLINE_STYLE_PROPERTY_PATTERN = /\b(?:borderWidth|border\w*Width|borderRadius|fontWeight|fontSize|color|backgroundColor|borderColor)\s*:/
const PHYSICAL_DIRECTION_PATTERN = /\b(?:border(?:Left|Right)\w*|margin(?:Left|Right)|padding(?:Left|Right))\s*:/
const FUNCTION_KEYWORD_PATTERN = /\bfunction\b/
const LINE_COMMENT_PATTERN = /(?<![:'"])\/\/(?!\/ <reference)/
const BLOCK_COMMENT_PATTERN = /\/\*(?!\*)/
const COMPONENT_EXPORT_PATTERN = /export const Sp\w+: FC</g

const readSources = async (dir: string, extension: string) => {
    const names = (await readdir(dir)).filter((name) => name.endsWith(extension))
    return Promise.all(names.map(async (name) => ({ name, source: await readFile(path.join(dir, name), 'utf8') })))
}

describe('네이티브 소스 정적 불변식', () => {
    test('7종 프리미티브와 테마 프로바이더 파일이 모두 존재한다', async () => {
        const names = (await readSources(COMPONENTS_DIR, '.tsx')).map(({ name }) => name)

        expect(new Set(names)).toEqual(new Set<string>([...PRIMITIVE_FILES, THEME_PROVIDER_FILE]))
    })

    test('컴포넌트와 스타일 모듈에 hex·rgb 색, 그림자·elevation, 스프링 모션이 없다', async () => {
        const sources = [...(await readSources(COMPONENTS_DIR, '.tsx')), ...(await readSources(STYLES_DIR, '.ts'))]
        const violations = sources.flatMap(({ name, source }) =>
            [RAW_COLOR_PATTERN, SHADOW_PROPERTY_PATTERN, SPRING_MOTION_PATTERN]
                .filter((pattern) => pattern.test(source))
                .map((pattern) => `${name}: ${pattern}`),
        )

        expect(violations).toEqual([])
    })

    test('컴포넌트는 선·반경·굵기·색을 직접 적지 않고 테마 기반 스타일 빌더만 쓴다', async () => {
        const components = (await readSources(COMPONENTS_DIR, '.tsx')).filter(({ name }) => name !== THEME_PROVIDER_FILE)

        components.forEach(({ name, source }) => {
            expect({ name, hasInlineStyle: INLINE_STYLE_PROPERTY_PATTERN.test(source) }).toEqual({ name, hasInlineStyle: false })
            expect({ name, usesTheme: source.includes('useSpTheme()') }).toEqual({ name, usesTheme: true })
        })
    })

    test('컴포넌트와 스타일 모듈에 좌우 물리 방향 선 · 여백 · 패딩 키가 없다', async () => {
        const sources = [...(await readSources(COMPONENTS_DIR, '.tsx')), ...(await readSources(STYLES_DIR, '.ts'))]

        sources.forEach(({ name, source }) => {
            expect({ name, hasPhysicalDirection: PHYSICAL_DIRECTION_PATTERN.test(source) }).toEqual({ name, hasPhysicalDirection: false })
        })
    })

    test('컴포넌트 파일마다 FC 컴포넌트 하나만 내보내고 function 키워드와 코드 주석이 없다', async () => {
        const components = await readSources(COMPONENTS_DIR, '.tsx')

        components.forEach(({ name, source }) => {
            expect({ name, count: source.match(COMPONENT_EXPORT_PATTERN)?.length ?? 0 }).toEqual({ name, count: 1 })
            expect({ name, hasFunction: FUNCTION_KEYWORD_PATTERN.test(source) }).toEqual({ name, hasFunction: false })
            expect({ name, hasComment: LINE_COMMENT_PATTERN.test(source) || BLOCK_COMMENT_PATTERN.test(source) }).toEqual({ name, hasComment: false })
        })
    })

    test('상호작용 프리미티브는 접근성 역할과 상태를 지정하고 터치 영역을 hitSlop 또는 입력 포커스 래퍼로 확보한다', async () => {
        const sources = (await readSources(COMPONENTS_DIR, '.tsx')).filter(({ name }) => INTERACTIVE_FILES.some((file) => file === name))
        const findSource = (name: string) => sources.find((entry) => entry.name === name)?.source ?? ''

        sources.forEach(({ name, source }) => {
            expect({ name, hasState: source.includes('accessibilityState=') }).toEqual({ name, hasState: true })
        })
        HIT_SLOP_FILES.forEach((name) => {
            expect({ name, hasHitSlop: findSource(name).includes('hitSlop=') }).toEqual({ name, hasHitSlop: true })
        })
        ROLE_FILES.forEach((name) => {
            expect({ name, hasRole: findSource(name).includes('accessibilityRole=') }).toEqual({ name, hasRole: true })
        })

        const inputSource = findSource(INPUT_FILE)
        expect(inputSource.includes('style={styles.touchArea}')).toBe(true)
        expect(inputSource.includes('inputRef.current?.focus()')).toBe(true)
        expect(inputSource.includes('accessible={false}')).toBe(true)
        expect(findSource(TABS_FILE).includes('style={styles.scroll}')).toBe(true)
    })

    test('고정 높이 컨트롤의 라벨은 한 줄로 고정한다', async () => {
        const sources = (await readSources(COMPONENTS_DIR, '.tsx')).filter(({ name }) => SINGLE_LINE_LABEL_FILES.some((file) => file === name))

        expect(sources).toHaveLength(SINGLE_LINE_LABEL_FILES.length)
        sources.forEach(({ name, source }) => {
            expect({ name, isSingleLine: source.includes('numberOfLines={1}') }).toEqual({ name, isSingleLine: true })
        })
    })

    test('탭은 접근성 이름을 라벨로 덮어쓰지 않아 카운트가 함께 읽힌다', async () => {
        const tabs = (await readSources(COMPONENTS_DIR, '.tsx')).find(({ name }) => name === TABS_FILE)

        expect(tabs?.source.includes('accessibilityLabel=')).toBe(false)
    })
})
