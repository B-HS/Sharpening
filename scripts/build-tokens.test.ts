import { describe, expect, test } from 'bun:test'
import { renderAllTokens, resolvePaletteRef, toSwiftPaint } from './build-tokens'

describe('토큰 빌드 파이프라인', () => {
    test('메모리 상에서 5종 타깃 산출물을 부수효과 없이 생성한다', async () => {
        const result = await renderAllTokens()

        expect(result.cssTokens).toContain('--sp-background:')
        expect(result.cssTokens).toContain("[data-palette='warm'][data-theme='light']")
        expect(result.cssTokens).toContain("[data-radius='sharp']")
        expect(result.shadcnTheme).toContain("@source './components';")
        expect(result.shadcnTheme).toContain("@source './internal';")
        expect(result.shadcnTheme).not.toContain("@import 'tailwindcss'")
        expect(result.shadcnTheme).toContain('@theme inline')
        expect(result.shadcnTheme).toContain('--color-signal: var(--sp-signal);')
        expect(result.nativeTokens).toContain('SHARPENING_NATIVE_TOKENS')
        expect(result.docsCatalog).toContain('"system": "sharpening"')
        expect(result.swiftTokens).toContain('public enum SpColorToken')
    })

    test('굵기 상한 600 이하와 표면 무그림자 불변식을 지킨다', async () => {
        const { docsCatalog } = await renderAllTokens()
        const parsed: unknown = JSON.parse(docsCatalog)

        expect(typeof parsed).toBe('object')
        if (typeof parsed !== 'object' || parsed === null) {
            throw new Error('카탈로그 객체 파싱 실패')
        }

        const record = parsed as Record<string, Record<string, unknown>>
        expect(record.invariants?.maxFontWeight).toBe(600)
        expect(record.invariants?.surfaceShadow).toBe('none')
        expect(record.invariants?.structureRadiusPx).toBe(0)
        expect(record.invariants?.controlRadiusPx).toBe(2)
    })

    test('반경 기본값을 명시도가 낮은 :root 단독 규칙에 두어 data-radius 전환이 모든 팔레트에서 이긴다', async () => {
        const { cssTokens } = await renderAllTokens()
        const rules = cssTokens.split('}').map((rule) => {
            const [selector = '', body = ''] = rule.split('{')
            return { selector: selector.trim(), body }
        })
        const radiusDefaultRules = rules.filter((rule) => rule.body.includes('--sp-radius-control: 2px') && !rule.selector.includes('data-radius'))
        const sharpRuleIndex = rules.findIndex((rule) => rule.selector === "[data-radius='sharp']")

        expect(radiusDefaultRules.map((rule) => rule.selector)).toEqual([':root'])
        expect(sharpRuleIndex).toBeGreaterThan(rules.findIndex((rule) => rule.selector === ':root'))
        expect(rules[sharpRuleIndex]?.body).toContain('--sp-radius-control: 0px')
    })

    test('생성된 CSS 산출물에 코드 주석과 미해결 참조가 없고 존재하지 않는 팔레트 참조 시 예외를 던진다', async () => {
        const { cssTokens, shadcnTheme } = await renderAllTokens()

        expect(cssTokens).not.toContain('/*')
        expect(shadcnTheme).not.toContain('/*')
        expect(cssTokens).not.toContain('undefined')
        expect(shadcnTheme).not.toContain('undefined')

        expect(() => resolvePaletteRef({}, 'missing.token')).toThrow()
    })

    test('Swift 산출물은 네 테마의 색과 iOS 치수를 담고 읽지 못하는 색이면 예외를 던진다', async () => {
        const { swiftTokens } = await renderAllTokens()

        expect(swiftTokens).toContain('static let warmLight: [SpColorToken: SpPaint]')
        expect(swiftTokens).toContain('public static let floatingMain: CGFloat = 58')
        expect(swiftTokens).toContain('case mutedForeground = "muted-foreground"')
        expect(swiftTokens).not.toContain('undefined')
        expect(toSwiftPaint('#0e0e0e')).toBe('SpPaint(0x0E0E0E)')
        expect(toSwiftPaint('rgba(255, 255, 255, 0.15)')).toBe('SpPaint(0xFFFFFF, 0.15)')
        expect(() => toSwiftPaint('red')).toThrow()
    })

    test('커밋된 Swift 토큰이 원본과 같다', async () => {
        const { swiftTokens } = await renderAllTokens()
        const committed = await Bun.file(`${import.meta.dir}/../ios/Sources/SharpeningUI/Tokens/SpTokens.generated.swift`).text()

        expect(committed).toBe(swiftTokens)
    })
})
