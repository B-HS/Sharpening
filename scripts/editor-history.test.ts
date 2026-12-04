import { describe, expect, test } from 'bun:test'
import { computeChangedRange } from '../packages/shadcn/internal/editor-history'

describe('에디터 히스토리 변경 구간', () => {
    test('삭제를 되돌리면 복원된 구간 전체를 선택 영역으로 돌려준다', () => {
        expect(computeChangedRange('abcd', 'abXYcd')).toEqual({ start: 2, end: 4 })
        expect(computeChangedRange('', 'xyz')).toEqual({ start: 0, end: 3 })
    })

    test('삽입을 되돌리면 삽입 지점에 길이 0의 커서를 돌려준다', () => {
        expect(computeChangedRange('abE2Ecd', 'abcd')).toEqual({ start: 2, end: 2 })
        expect(computeChangedRange('abcc', 'abc')).toEqual({ start: 3, end: 3 })
    })

    test('서식 래핑을 되돌리면 래핑이 벗겨진 본문 구간을 돌려준다', () => {
        expect(computeChangedRange('ab**word**cd', 'abwordcd')).toEqual({ start: 2, end: 6 })
    })

    test('내용이 같으면 문서 끝의 길이 0 구간을 돌려준다', () => {
        expect(computeChangedRange('same', 'same')).toEqual({ start: 4, end: 4 })
    })
})
