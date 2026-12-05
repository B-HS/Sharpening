import { describe, expect, test } from 'bun:test'
import { HEADING_LEVELS, isHeadingLevel, toHeadingSelector } from '../src/core/heading-levels'

describe('헤딩 수준', () => {
    test('1 부터 6 까지의 정수만 헤딩 수준으로 인정한다', () => {
        expect(HEADING_LEVELS.map(isHeadingLevel)).toEqual([true, true, true, true, true, true])
        expect([0, 7, -1, 1.5, Number.NaN].map(isHeadingLevel)).toEqual([false, false, false, false, false])
    })

    test('제외 목록이 없으면 h1 부터 h6 까지 모두 고르는 선택자를 만든다', () => {
        expect(toHeadingSelector()).toBe('h1, h2, h3, h4, h5, h6')
        expect(toHeadingSelector([])).toBe('h1, h2, h3, h4, h5, h6')
    })

    test('제외한 수준을 뺀 선택자를 수준 순서대로 만든다', () => {
        expect(toHeadingSelector([3, 1])).toBe('h2, h4, h5, h6')
        expect(toHeadingSelector([1, 3, 5])).toBe('h2, h4, h6')
    })

    test('모든 수준을 제외하면 빈 선택자를 돌려준다', () => {
        expect(toHeadingSelector(HEADING_LEVELS)).toBe('')
    })
})
