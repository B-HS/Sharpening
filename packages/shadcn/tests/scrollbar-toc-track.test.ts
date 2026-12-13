import { describe, expect, test } from 'bun:test'
import { layoutTrack } from '../../scrollbar-toc/src/core/track-layout'
import { computeThumbMetrics, SCROLL_THUMB_MIN_SIZE_PX, SCROLL_TRACK_MARGIN_PX } from '../internal/virtual-scroll-physics'

const VIEWPORT_HEIGHTS = [720, 900, 1440, 2160]
const DOCUMENT_HEIGHT_FACTORS = [1.5, 3, 6.087, 12, 40, 120]
const SCROLL_PADDINGS = [40, 44, 68, 84]
const SCROLL_PROGRESSES = [0, 0.25, 0.5, 0.75, 1]
const BUTTON_HEIGHT = 22
const POSITION_PRECISION_DIGITS = 6

const readWindowThumbTop = (scrollY: number, viewportHeight: number, documentHeight: number, scrollPadding: number) => {
    const trackElementHeight = viewportHeight - scrollPadding
    const metrics = computeThumbMetrics(
        scrollY,
        viewportHeight,
        documentHeight,
        trackElementHeight - SCROLL_TRACK_MARGIN_PX * 2,
        SCROLL_THUMB_MIN_SIZE_PX,
    )

    return scrollPadding + SCROLL_TRACK_MARGIN_PX + metrics.thumbOffset
}

describe('ScrollbarToc 막대와 window VirtualScroll 썸의 위치 정합', () => {
    test('막대는 그 헤딩으로 이동했을 때 window 스크롤바 썸의 위쪽 끝과 같은 자리에 놓인다', () => {
        const cases = VIEWPORT_HEIGHTS.flatMap((viewportHeight) =>
            DOCUMENT_HEIGHT_FACTORS.flatMap((factor) =>
                SCROLL_PADDINGS.map((scrollPadding) => ({ viewportHeight, documentHeight: Math.round(viewportHeight * factor), scrollPadding })),
            ),
        )
        const mismatches = cases.flatMap(({ viewportHeight, documentHeight, scrollPadding }) => {
            const scrollTargets = SCROLL_PROGRESSES.map((progress) => Math.round(progress * (documentHeight - viewportHeight)))
            const items = layoutTrack({
                documentTops: scrollTargets.map((scrollTarget) => scrollTarget + scrollPadding),
                documentHeight,
                viewportHeight,
                scrollOffset: scrollPadding,
                buttonHeight: BUTTON_HEIGHT,
                trackInset: SCROLL_TRACK_MARGIN_PX,
                minThumbLength: SCROLL_THUMB_MIN_SIZE_PX,
            })

            return scrollTargets.flatMap((scrollTarget, index) => {
                const markerTop = items[index]?.markerTop ?? Number.NaN
                const thumbTop = readWindowThumbTop(scrollTarget, viewportHeight, documentHeight, scrollPadding)

                return Math.abs(markerTop - thumbTop) < 10 ** -POSITION_PRECISION_DIGITS
                    ? []
                    : [{ viewportHeight, documentHeight, scrollPadding, scrollTarget, markerTop, thumbTop }]
            })
        })

        expect(cases.length).toBe(VIEWPORT_HEIGHTS.length * DOCUMENT_HEIGHT_FACTORS.length * SCROLL_PADDINGS.length)
        expect(mismatches).toEqual([])
    })

    test('썸이 최소 길이로 고정되는 긴 문서도 정합 대상에 들어 있다', () => {
        const longestDocumentFactor = Math.max(...DOCUMENT_HEIGHT_FACTORS)

        expect(
            VIEWPORT_HEIGHTS.filter((viewportHeight) => {
                const trackLength = viewportHeight - Math.max(...SCROLL_PADDINGS) - SCROLL_TRACK_MARGIN_PX * 2
                const metrics = computeThumbMetrics(0, viewportHeight, viewportHeight * longestDocumentFactor, trackLength, SCROLL_THUMB_MIN_SIZE_PX)

                return metrics.thumbSize === SCROLL_THUMB_MIN_SIZE_PX
            }).length,
        ).toBeGreaterThan(0)
    })
})
