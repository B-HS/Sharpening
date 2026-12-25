import { describe, expect, test } from 'bun:test'
import { formatLabel, formatLabelParts, resolveLabels, type SharpeningLabels } from '../lib/labels'

const DEFAULTS: SharpeningLabels['combobox'] = {
    placeholder: '항목 선택',
    searchPlaceholder: '검색...',
    emptyMessage: '일치하는 항목이 없습니다.',
}

describe('문구의 자리 채우기', () => {
    test('이름이 같은 자리를 모두 값으로 바꾼다', () => {
        expect(formatLabel('{year}.{month} ({year})', { year: 2026, month: '12' })).toBe('2026.12 (2026)')
    })

    test('값이 0이나 빈 글자여도 채운다', () => {
        expect(formatLabel('{count} lines{suffix}', { count: 0, suffix: '' })).toBe('0 lines')
    })

    test('값이 없는 자리는 적힌 그대로 둔다', () => {
        expect(formatLabel('{name} 제거 ({count})', { name: 'a.png' })).toBe('a.png 제거 ({count})')
    })

    test('값에 든 치환 기호와 자리 모양 글자를 다시 풀지 않는다', () => {
        expect(formatLabel('{name} 제거', { name: '$&-$1' })).toBe('$&-$1 제거')
        expect(formatLabel('{name} 제거', { name: '{name}' })).toBe('{name} 제거')
    })

    test('나누어 채우면 고정 글자와 값이 따로 남고 이으면 같은 문구가 된다', () => {
        expect(formatLabelParts('{year}.{month}', { year: 2026, month: '12' })).toEqual(['2026', '.', '12'])
        expect(formatLabelParts('{count} lines', { count: 0 })).toEqual(['0', ' lines'])
        expect(formatLabelParts('"{tag}" 태그 추가', { tag: '{tag}' })).toEqual(['"', '{tag}', '" 태그 추가'])
        expect(formatLabelParts('이전 달', {})).toEqual(['이전 달'])
    })
})

describe('문구 덮어쓰기', () => {
    test('덮을 문구가 없으면 기본 문구를 그대로 쓴다', () => {
        expect(resolveLabels(DEFAULTS)).toEqual(DEFAULTS)
        expect(resolveLabels(DEFAULTS, undefined, {})).toEqual(DEFAULTS)
    })

    test('뒤에 넘긴 문구가 앞의 문구를 덮고 나머지는 남긴다', () => {
        expect(resolveLabels(DEFAULTS, { placeholder: 'Outer', emptyMessage: 'None' }, { placeholder: 'Inner' })).toEqual({
            placeholder: 'Inner',
            searchPlaceholder: '검색...',
            emptyMessage: 'None',
        })
    })

    test('undefined 는 앞의 문구를 지우지 않고 빈 글자는 덮는다', () => {
        expect(resolveLabels(DEFAULTS, { placeholder: 'Outer' }, { placeholder: undefined, emptyMessage: '' })).toEqual({
            placeholder: 'Outer',
            searchPlaceholder: '검색...',
            emptyMessage: '',
        })
    })

    test('기본 문구 객체를 바꾸지 않는다', () => {
        resolveLabels(DEFAULTS, { placeholder: 'Outer' })

        expect(DEFAULTS.placeholder).toBe('항목 선택')
    })
})
