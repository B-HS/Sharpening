import { describe, expect, test } from 'bun:test'
import {
    computeReleaseVelocity,
    computeThumbMetrics,
    shouldTranslateWheelToHorizontal,
    stepInertiaFrame,
} from '../packages/shadcn/internal/virtual-scroll-physics'

describe('VirtualScroll 2D 물리 및 썸 기하 엔진', () => {
    test('스크롤 가능 영역이 없으면 썸을 비활성화하고 스크롤 가능 시 비례 크기와 오프셋을 계산한다', () => {
        const flat = computeThumbMetrics(0, 400, 400, 392, 28)
        expect(flat.canScroll).toBe(false)
        expect(flat.thumbSize).toBe(0)

        const scrollable = computeThumbMetrics(300, 400, 1000, 300, 28)
        expect(scrollable.canScroll).toBe(true)
        expect(scrollable.maxScroll).toBe(600)
        expect(scrollable.thumbSize).toBe(120)
        expect(Math.round(scrollable.thumbOffset)).toBe(90)
    })

    test('포인터 샘플에서 해제 속도를 계산하고 최대 속도 상한으로 클램핑한다', () => {
        const normal = computeReleaseVelocity(
            [
                { position: 100, timeMs: 1000 },
                { position: 150, timeMs: 1050 },
            ],
            1060,
            3.2,
        )
        expect(normal).toBeCloseTo(1, 3)

        const clamped = computeReleaseVelocity(
            [
                { position: 0, timeMs: 1000 },
                { position: 500, timeMs: 1010 },
            ],
            1015,
            3.2,
        )
        expect(clamped).toBe(3.2)
    })

    test('관성 프레임은 지수 마찰로 감쇠하고 경계에 닿으면 즉시 정지한다', () => {
        const mid = stepInertiaFrame(100, 1.5, 16.667, 0, 500, 0.94, 0.02)
        expect(mid.isStopped).toBe(false)
        expect(mid.position).toBeGreaterThan(120)
        expect(mid.velocityPxPerMs).toBeLessThan(1.5)

        const edge = stepInertiaFrame(495, 2.0, 16.667, 0, 500, 0.94, 0.02)
        expect(edge.position).toBe(500)
        expect(edge.velocityPxPerMs).toBe(0)
        expect(edge.isStopped).toBe(true)
    })

    test('세로 휠을 가로 스크롤로 변환하되 좌우 끝에 닿으면 페이지 세로 스크롤을 통과시킨다', () => {
        expect(shouldTranslateWheelToHorizontal(0, 60, 0, 300)).toBe(true)
        expect(shouldTranslateWheelToHorizontal(0, -60, 0, 300)).toBe(false)
        expect(shouldTranslateWheelToHorizontal(0, 60, 300, 300)).toBe(false)
        expect(shouldTranslateWheelToHorizontal(0, -60, 300, 300)).toBe(true)
        expect(shouldTranslateWheelToHorizontal(80, 20, 100, 300)).toBe(false)
    })
})
