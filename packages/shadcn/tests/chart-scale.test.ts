import { describe, expect, test } from 'bun:test'
import { formatAxisTime, niceTicks, timeTicks } from '../internal/chart-scale'

const MINUTE_MS = 60_000
const HOUR_MS = 60 * MINUTE_MS

describe('값 축의 눈금', () => {
    test.each([
        [0, 228, [0, 100, 200, 300]],
        [0, 1, [0, 0.25, 0.5, 0.75, 1]],
        [-5, 5, [-5, -2.5, 0, 2.5, 5]],
        [0, 0.03, [0, 0.01, 0.02, 0.03]],
    ])('%d 부터 %d 까지를 알맞게 끊는다', (min, max, expected) => {
        expect(niceTicks(min, max, 4)).toEqual(expected)
    })

    test('값이 모두 같아도 축이 있다', () => {
        expect(niceTicks(0, 0, 4)).toEqual([0, 1])
        expect(niceTicks(0, Number.NaN, 4)).toEqual([0, 1])
    })
})

describe('시간 축의 눈금', () => {
    test('정해진 단위의 시각에 놓는다', () => {
        const from = new Date(2027, 0, 2, 3, 2).getTime()
        const ticks = timeTicks(from, from + 30 * MINUTE_MS, 6)
        expect(ticks.map((tick) => new Date(tick).getMinutes())).toEqual([5, 10, 15, 20, 25, 30])
    })

    test('하루를 넘으면 그 지역의 자정에 맞춘다', () => {
        const from = new Date(2027, 0, 1, 15).getTime()
        const ticks = timeTicks(from, from + 72 * HOUR_MS, 3)
        expect(ticks.map((tick) => new Date(tick).getHours())).toEqual([0, 0, 0])
    })

    test('길이에 맞춰 짧게 적는다', () => {
        const at = new Date(2027, 0, 2, 3, 4, 5).getTime()
        expect(formatAxisTime(at, 5 * MINUTE_MS)).toBe('03:04:05')
        expect(formatAxisTime(at, HOUR_MS)).toBe('03:04')
        expect(formatAxisTime(at, 48 * HOUR_MS)).toBe('1/2 03:04')
        expect(formatAxisTime(at, 240 * HOUR_MS)).toBe('1/2')
    })
})
