import { describe, expect, test } from 'bun:test'
import { hasDisallowedCodeComment, verifySharpeningSystem } from './verify-system'

describe('시스템 정합성 검증 게이트', () => {
    test('문자열 리터럴 내부 패턴과 영어 JSDoc은 허용하고 일반 주석은 정확히 차단한다', () => {
        expect(hasDisallowedCodeComment("const accept = 'image/*'")).toBe(false)
        expect(hasDisallowedCodeComment('const url = "https://sharpening.dev/docs"')).toBe(false)
        expect(hasDisallowedCodeComment('/**\n * Public API doc.\n */\nexport const run = () => 1')).toBe(false)
        expect(hasDisallowedCodeComment('const x = 1 // 설명 주석')).toBe(true)
        expect(hasDisallowedCodeComment('const x = /* 블록 주석 */ 1')).toBe(true)
        expect(hasDisallowedCodeComment('<div>{/* JSX 주석 */}</div>')).toBe(true)
    })

    test('전체 저장소가 81종 커버리지·디자인·RSC·FSD·문서 불변식을 위반 0건으로 통과한다', async () => {
        const summary = await verifySharpeningSystem()

        expect(summary.totalComponents).toBe(81)
        expect(summary.errors).toEqual([])
    })
})
