import { describe, expect, test } from 'bun:test'
import { pinNavigationTarget, resolveActiveHeading, type ActiveHeadingCandidate } from '../src/core/active-heading'

const MAX_SCROLL_Y = 1000
const CANDIDATES: readonly ActiveHeadingCandidate<string>[] = [
    { key: 'intro', scrollTarget: 200 },
    { key: 'usage', scrollTarget: 600 },
    { key: 'faq', scrollTarget: MAX_SCROLL_Y },
    { key: 'license', scrollTarget: MAX_SCROLL_Y },
]

const resolveAt = (scrollY: number, pinned: ReturnType<typeof pinNavigationTarget<string>> = null) =>
    resolveActiveHeading({ candidates: CANDIDATES, scrollY, maxScrollY: MAX_SCROLL_Y, pinned })

describe('활성 헤딩 판정', () => {
    test('첫 헤딩의 목표에 닿기 전에는 활성 헤딩이 없다', () => {
        expect(resolveAt(0).activeKey).toBeNull()
        expect(resolveAt(199).activeKey).toBeNull()
    })

    test('목표가 스크롤 위치 이하인 마지막 헤딩이 활성이다', () => {
        expect(resolveAt(200).activeKey).toBe('intro')
        expect(resolveAt(599).activeKey).toBe('intro')
        expect(resolveAt(600).activeKey).toBe('usage')
    })

    test('목표가 문서 끝으로 제한된 헤딩이 여럿이면 문서 끝에서는 마지막 헤딩이 활성이다', () => {
        expect(resolveAt(MAX_SCROLL_Y).activeKey).toBe('license')
    })
})

describe('문서 끝 기억', () => {
    test('목표가 문서 끝 이상인 이동만 기억한다', () => {
        expect(pinNavigationTarget('faq', MAX_SCROLL_Y, MAX_SCROLL_Y)).toEqual({ key: 'faq', hasReachedDocumentEnd: false })
        expect(pinNavigationTarget('usage', 600, MAX_SCROLL_Y)).toBeNull()
    })

    test('기억한 헤딩은 문서 끝에 머무는 동안 마지막 헤딩 대신 활성이다', () => {
        const atEnd = resolveAt(MAX_SCROLL_Y, pinNavigationTarget('faq', MAX_SCROLL_Y, MAX_SCROLL_Y))

        expect(atEnd).toEqual({ activeKey: 'faq', pinned: { key: 'faq', hasReachedDocumentEnd: true } })
        expect(resolveAt(MAX_SCROLL_Y, atEnd.pinned)).toEqual(atEnd)
    })

    test('문서 끝으로 가는 도중에는 기억을 지우지 않고 위치 기준으로 판정한다', () => {
        const pinned = pinNavigationTarget('faq', MAX_SCROLL_Y, MAX_SCROLL_Y)
        const midway = resolveAt(700, pinned)

        expect(midway).toEqual({ activeKey: 'usage', pinned })
        expect(resolveAt(MAX_SCROLL_Y, midway.pinned).activeKey).toBe('faq')
    })

    test('문서 끝에 닿은 뒤 끝을 벗어나면 기억을 지우고 다시 끝에 닿으면 마지막 헤딩이 활성이다', () => {
        const atEnd = resolveAt(MAX_SCROLL_Y, pinNavigationTarget('faq', MAX_SCROLL_Y, MAX_SCROLL_Y))
        const leaving = resolveAt(MAX_SCROLL_Y - 1, atEnd.pinned)

        expect(leaving).toEqual({ activeKey: 'usage', pinned: null })
        expect(resolveAt(MAX_SCROLL_Y, leaving.pinned).activeKey).toBe('license')
    })

    test('기억한 헤딩이 사라졌거나 목표가 문서 끝보다 앞이면 위치 기준으로 판정한다', () => {
        expect(resolveAt(MAX_SCROLL_Y, pinNavigationTarget('removed', MAX_SCROLL_Y, MAX_SCROLL_Y)).activeKey).toBe('license')
        expect(resolveAt(MAX_SCROLL_Y, pinNavigationTarget('usage', MAX_SCROLL_Y, MAX_SCROLL_Y)).activeKey).toBe('license')
    })
})
