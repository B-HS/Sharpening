import { describe, expect, test } from 'bun:test'
import { formatDate, parseDate } from '../lib/date'

const CHRISTMAS = '2026-12-25'
const CHRISTMAS_TEXTS = [
    '20261225',
    '2026-12-25',
    '2026.12.25',
    '2026/12/25',
    '2026 12 25',
    '2026. 12. 25.',
    '2026 - 12 - 25',
    ' 2026.12.25 ',
    '2026년 12월 25일',
    '2026년12월25일',
    '2026年12月25日',
    '２０２６．１２．２５',
    '2026년 12월 25일'.normalize('NFD'),
] as const
const SINGLE_DIGIT_TEXTS = [
    ['2026.2.3', '2026-02-03'],
    ['2026-02-3', '2026-02-03'],
    ['2026/2/03', '2026-02-03'],
    ['2026년 2월 3일', '2026-02-03'],
] as const
const MISSING_DAY_TEXTS = ['2026.02.30', '20261301', '2026-00-10', '2026.12.00', '0000.01.01', '0099.12.31', '2027.02.29'] as const
const UNREADABLE_TEXTS = [
    '',
    '2026',
    '2026.12',
    '2026.12.',
    '2026122',
    '202612251',
    '26.12.25',
    '25.12.2026',
    '12/25/2026',
    '2026.1225',
    '2026-12-25T00:00:00',
    '2026.12.25 09:30',
    '2026.12.25 (금)',
    '2026..12..25',
    '2026년 12월 25',
    'Dec 25, 2026',
] as const

const readDateKey = (text: string) => {
    const date = parseDate(text)?.date
    return date ? formatDate(date, 'YYYY-MM-DD') : null
}

describe('날짜 표기', () => {
    test('연도는 네 자리, 월과 일은 두 자리로 적는다', () => {
        expect(formatDate(new Date(2026, 0, 2), 'YYYY-MM-DD')).toBe('2026-01-02')
        expect(formatDate(new Date(2026, 11, 25), 'YYYY.MM.DD')).toBe('2026.12.25')
    })

    test('1000년 이전도 네 자리로 채운다', () => {
        const date = new Date(2026, 0, 2)
        date.setFullYear(987)

        expect(formatDate(date, 'YYYY-MM-DD')).toBe('0987-01-02')
    })
})

describe('적은 글자를 날짜로 읽기', () => {
    test.each(CHRISTMAS_TEXTS)('%p 를 두 자리 월과 일의 날짜로 읽는다', (text) => {
        expect(readDateKey(text)).toBe(CHRISTMAS)
        expect(parseDate(text)?.hasTwoDigitParts).toBe(true)
    })

    test.each(SINGLE_DIGIT_TEXTS)('%p 는 읽고 한 자리가 있음을 알린다', (text, expected) => {
        expect(readDateKey(text)).toBe(expected)
        expect(parseDate(text)?.hasTwoDigitParts).toBe(false)
    })

    test('로컬 시간 00:00 의 날짜를 만든다', () => {
        expect(parseDate('2026.12.25')?.date?.getTime()).toBe(new Date(2026, 11, 25).getTime())
    })

    test.each(MISSING_DAY_TEXTS)('%p 는 없는 날짜로 읽는다', (text) => {
        expect(parseDate(text)).toEqual({ date: null, hasTwoDigitParts: true })
    })

    test('윤년의 2월 29일은 있는 날짜다', () => {
        expect(readDateKey('2028.02.29')).toBe('2028-02-29')
    })

    test.each(UNREADABLE_TEXTS)('%p 는 읽지 않는다', (text) => {
        expect(parseDate(text)).toBeNull()
    })
})
