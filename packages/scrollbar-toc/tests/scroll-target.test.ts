import { describe, expect, test } from 'bun:test'
import { resolveMaxScrollY, resolveScrollTarget } from '../src/core/scroll-target'

const SCROLL_OFFSET = 44
const MAX_SCROLL_Y = 3000

describe('최대 스크롤', () => {
    test('문서 높이에서 뷰포트 높이를 뺀 값이고 스크롤되지 않으면 0 이다', () => {
        expect(resolveMaxScrollY(4000, 900)).toBe(3100)
        expect(resolveMaxScrollY(900, 900)).toBe(0)
        expect(resolveMaxScrollY(600, 900)).toBe(0)
    })
})

describe('이동 목표', () => {
    test('헤딩 문서 위치에서 scrollOffset 을 뺀 곳이 목표다', () => {
        expect(resolveScrollTarget({ documentTop: 1000, scrollOffset: 100, maxScrollY: MAX_SCROLL_Y })).toBe(900)
    })

    test('소수 위치는 내림해 헤딩이 고정 크롬 밑으로 들어가지 않는다', () => {
        expect(resolveScrollTarget({ documentTop: 1200.78, scrollOffset: SCROLL_OFFSET, maxScrollY: MAX_SCROLL_Y })).toBe(1156)
        expect(resolveScrollTarget({ documentTop: 1200.01, scrollOffset: SCROLL_OFFSET, maxScrollY: MAX_SCROLL_Y })).toBe(1156)
    })

    test('최대 스크롤보다 크면 문서 끝으로 제한한다', () => {
        expect(resolveScrollTarget({ documentTop: 3500, scrollOffset: SCROLL_OFFSET, maxScrollY: MAX_SCROLL_Y })).toBe(MAX_SCROLL_Y)
    })

    test('헤딩이 오프셋보다 위에 있으면 0 에서 멈춘다', () => {
        expect(resolveScrollTarget({ documentTop: 20, scrollOffset: SCROLL_OFFSET, maxScrollY: MAX_SCROLL_Y })).toBe(0)
        expect(resolveScrollTarget({ documentTop: -100, scrollOffset: 0, maxScrollY: MAX_SCROLL_Y })).toBe(0)
    })
})
