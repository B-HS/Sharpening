import { describe, expect, test } from 'bun:test'
import { ITEM_GAP_PX, layoutTrack, MARKER_HEIGHT_PX, type TrackItem, type TrackLayoutInput } from '../src/core/track-layout'

const VIEWPORT_HEIGHT = 900
const DOCUMENT_HEIGHT = 4500
const SCROLL_OFFSET = 44
const TRACK_INSET = 4
const BUTTON_HEIGHT = 22
const TRACK_START = SCROLL_OFFSET + TRACK_INSET
const TRACK_END = VIEWPORT_HEIGHT - TRACK_INSET
const TRACK_LENGTH = TRACK_END - TRACK_START
const THUMB_LENGTH = 170
const MAX_SCROLL_Y = DOCUMENT_HEIGHT - VIEWPORT_HEIGHT
const MARKER_PITCH = MARKER_HEIGHT_PX + ITEM_GAP_PX
const LABEL_PITCH = BUTTON_HEIGHT + ITEM_GAP_PX
const LABEL_CENTERING_OFFSET = (MARKER_HEIGHT_PX - BUTTON_HEIGHT) / 2
const LAST_MARKER_TOP = TRACK_END - MARKER_HEIGHT_PX
const LAST_LABEL_TOP = TRACK_END - BUTTON_HEIGHT
const MIN_THUMB_LENGTH = 28
const LONG_DOCUMENT_HEIGHT = 90000
const POSITION_PRECISION_DIGITS = 6
const PLAIN_VIEWPORT_HEIGHT = 1000
const SMALL_VIEWPORT_HEIGHT = 100
const SMALL_TRACK_BUTTON_HEIGHT = 30
const EVEN_DOCUMENT_HEADING_COUNT = 64
const EVEN_DOCUMENT_FIRST_TOP = 3000
const EVEN_DOCUMENT_SECTION_HEIGHT = 320
const EVEN_DOCUMENT_TRAILING_HEIGHT = 900
const EVEN_DOCUMENT_ITEM_COUNT = 32
const LONG_DOCUMENT_HEADING_COUNT = 200
const LONG_DOCUMENT_FIRST_TOP = 444
const LONG_DOCUMENT_SECTION_HEIGHT = 320
const LONG_DOCUMENT_TOTAL_HEIGHT = 72000
const RANDOM_CASE_COUNT = 600
const RANDOM_SEED = 20261213
const RANDOM_MAX_HEADING_COUNT = 300
const LCG_MULTIPLIER = 1103515245
const LCG_INCREMENT = 12345
const LCG_MODULUS = 2 ** 31
const PLACEMENT_TOLERANCE_PX = 1e-6

const layout = (documentTops: readonly number[], overrides: Partial<TrackLayoutInput> = {}) =>
    layoutTrack({
        documentTops,
        documentHeight: DOCUMENT_HEIGHT,
        viewportHeight: VIEWPORT_HEIGHT,
        scrollOffset: SCROLL_OFFSET,
        buttonHeight: BUTTON_HEIGHT,
        trackInset: TRACK_INSET,
        minThumbLength: 0,
        ...overrides,
    })

const layoutOnPlainTrack = (trackTops: readonly number[], overrides: Partial<TrackLayoutInput> = {}) =>
    layoutTrack({
        documentTops: trackTops.map((top) => top * 2),
        documentHeight: PLAIN_VIEWPORT_HEIGHT * 2,
        viewportHeight: PLAIN_VIEWPORT_HEIGHT,
        scrollOffset: 0,
        buttonHeight: BUTTON_HEIGHT,
        trackInset: 0,
        minThumbLength: 0,
        ...overrides,
    })

const layoutOnSmallTrack = (trackTops: readonly number[]) =>
    layoutOnPlainTrack(trackTops, {
        documentHeight: SMALL_VIEWPORT_HEIGHT * 2,
        viewportHeight: SMALL_VIEWPORT_HEIGHT,
        buttonHeight: SMALL_TRACK_BUTTON_HEIGHT,
    })

const readThumbTopAt = (scrollY: number) => TRACK_START + (scrollY / MAX_SCROLL_Y) * (TRACK_LENGTH - THUMB_LENGTH)

const readMarkers = (items: readonly TrackItem[]) => items.map(({ headingIndexes, markerTop }) => ({ headingIndexes, markerTop }))

const createSeededRandom = (seed: number) => {
    let state = seed

    return () => {
        state = (state * LCG_MULTIPLIER + LCG_INCREMENT) % LCG_MODULUS
        return state / LCG_MODULUS
    }
}

const readPlacementViolations = (
    items: readonly TrackItem[],
    { documentTops, viewportHeight, scrollOffset, buttonHeight, trackInset }: TrackLayoutInput,
) => {
    const trackStart = scrollOffset + trackInset
    const trackEnd = viewportHeight - trackInset
    const sortHeadingIndexes = (indexes: readonly number[]) => [...indexes].sort((left, right) => left - right)
    const hasEveryHeadingOnce = Bun.deepEquals(
        sortHeadingIndexes(items.flatMap((item) => item.headingIndexes)),
        documentTops.map((_, index) => index),
    )

    return [
        ...(hasEveryHeadingOnce ? [] : ['모든 헤딩이 정확히 한 항목에 들어가지 않음']),
        ...items
            .filter((item) => !Bun.deepEquals(item.headingIndexes, sortHeadingIndexes(item.headingIndexes)))
            .map((item) => `문서 순서가 아닌 항목 ${item.headingIndexes.join(',')}`),
        ...items
            .filter(
                (item) =>
                    item.markerTop < trackStart - PLACEMENT_TOLERANCE_PX || item.markerTop + MARKER_HEIGHT_PX > trackEnd + PLACEMENT_TOLERANCE_PX,
            )
            .map((item) => `트랙을 벗어난 막대 ${item.markerTop}`),
        ...items
            .filter((item) => item.labelTop < trackStart - PLACEMENT_TOLERANCE_PX || item.labelTop + buttonHeight > trackEnd + PLACEMENT_TOLERANCE_PX)
            .map((item) => `트랙을 벗어난 라벨 ${item.labelTop}`),
        ...items.slice(1).flatMap((item, index) => {
            const previous = items[index]

            return [
                ...(item.markerTop - previous.markerTop < MARKER_HEIGHT_PX + ITEM_GAP_PX - PLACEMENT_TOLERANCE_PX
                    ? [`간격이 모자란 막대 ${previous.markerTop} -> ${item.markerTop}`]
                    : []),
                ...(item.labelTop - previous.labelTop < buttonHeight + ITEM_GAP_PX - PLACEMENT_TOLERANCE_PX
                    ? [`간격이 모자란 라벨 ${previous.labelTop} -> ${item.labelTop}`]
                    : []),
            ]
        }),
    ]
}

describe('트랙 매핑', () => {
    test('막대는 그 헤딩으로 이동했을 때 스크롤바 썸의 위쪽 끝이 놓이는 자리에 놓인다', () => {
        const scrollTargets = [0, 900, 1800, 3600]
        const items = layout(scrollTargets.map((scrollTarget) => scrollTarget + SCROLL_OFFSET))

        expect(Math.round((VIEWPORT_HEIGHT / DOCUMENT_HEIGHT) * TRACK_LENGTH)).toBe(THUMB_LENGTH)
        expect(items.map((item) => item.headingIndexes)).toEqual([[0], [1], [2], [3]])
        items.forEach((item, index) => expect(item.markerTop).toBeCloseTo(readThumbTopAt(scrollTargets[index]), POSITION_PRECISION_DIGITS))
        expect(items[0]?.markerTop).toBe(TRACK_START)
        expect(items[2]?.markerTop).toBeCloseTo(TRACK_START + (TRACK_LENGTH - THUMB_LENGTH) / 2, POSITION_PRECISION_DIGITS)
    })

    test('끝까지 스크롤해도 닿지 못하는 헤딩의 막대는 같은 비율로 이어져 문서 끝에 멈춘 썸 안쪽에 놓인다', () => {
        const [item] = layout([MAX_SCROLL_Y + SCROLL_OFFSET + 450])

        expect(item?.markerTop).toBeCloseTo(readThumbTopAt(MAX_SCROLL_Y + 450), POSITION_PRECISION_DIGITS)
        expect(item?.markerTop).toBeGreaterThan(readThumbTopAt(MAX_SCROLL_Y))
        expect(item?.markerTop).toBeLessThan(readThumbTopAt(MAX_SCROLL_Y) + THUMB_LENGTH)
    })

    test('scrollOffset 보다 위에 있는 헤딩의 막대는 트랙 시작에 놓인다', () => {
        expect(layout([0]).map((item) => item.markerTop)).toEqual([TRACK_START])
        expect(layout([-100], { scrollOffset: 100 }).map((item) => item.markerTop)).toEqual([100 + TRACK_INSET])
    })

    test('문서 끝에 있는 헤딩의 막대도 트랙 끝을 넘지 않는다', () => {
        expect(layout([DOCUMENT_HEIGHT], { documentHeight: DOCUMENT_HEIGHT, minThumbLength: TRACK_LENGTH / 2 })[0]?.markerTop).toBeLessThanOrEqual(
            LAST_MARKER_TOP,
        )
        expect(layoutOnPlainTrack([PLAIN_VIEWPORT_HEIGHT])[0]?.markerTop).toBe(PLAIN_VIEWPORT_HEIGHT - MARKER_HEIGHT_PX)
    })

    test('trackInset 이 고정 영역 아래와 뷰포트 아래 끝에서 트랙을 띄운다', () => {
        const [first, last] = layout([0, DOCUMENT_HEIGHT * 2], { trackInset: 20 })

        expect(first?.markerTop).toBe(SCROLL_OFFSET + 20)
        expect(last?.markerTop).toBe(VIEWPORT_HEIGHT - 20 - MARKER_HEIGHT_PX)
    })

    test('썸이 minThumbLength 로 고정되는 긴 문서에서는 줄어든 썸 이동 구간을 따른다', () => {
        const maxScrollY = LONG_DOCUMENT_HEIGHT - VIEWPORT_HEIGHT
        const input = { documentHeight: LONG_DOCUMENT_HEIGHT, minThumbLength: MIN_THUMB_LENGTH }
        const [item] = layout([maxScrollY / 2 + SCROLL_OFFSET], input)
        const [proportional] = layout([maxScrollY / 2 + SCROLL_OFFSET], { ...input, minThumbLength: 0 })

        expect(Math.round((VIEWPORT_HEIGHT / LONG_DOCUMENT_HEIGHT) * TRACK_LENGTH)).toBeLessThan(MIN_THUMB_LENGTH)
        expect(item?.markerTop).toBeCloseTo(TRACK_START + (TRACK_LENGTH - MIN_THUMB_LENGTH) / 2, POSITION_PRECISION_DIGITS)
        expect(proportional?.markerTop).toBeGreaterThan(item?.markerTop ?? Number.POSITIVE_INFINITY)
    })

    test('음수 scrollOffset 은 그대로 위치 계산에 쓴다', () => {
        expect(layoutOnPlainTrack([0], { scrollOffset: -100 })[0]?.markerTop).toBeCloseTo(-100 + 100 * (550 / 1000), POSITION_PRECISION_DIGITS)
    })

    test('scrollOffset 이 뷰포트보다 커 트랙이 남지 않으면 모든 헤딩을 하나로 포개어 트랙 끝에 둔다', () => {
        expect(layoutOnPlainTrack([0, 400], { scrollOffset: 10000 })).toEqual([
            { headingIndexes: [0, 1], markerTop: PLAIN_VIEWPORT_HEIGHT, labelTop: PLAIN_VIEWPORT_HEIGHT },
        ])
    })

    test('문서가 스크롤되지 않으면 항목을 만들지 않는다', () => {
        expect(layoutOnPlainTrack([100], { documentHeight: PLAIN_VIEWPORT_HEIGHT })).toEqual([])
        expect(layoutOnPlainTrack([100], { documentHeight: PLAIN_VIEWPORT_HEIGHT - 1 })).toEqual([])
    })

    test('헤딩이 없으면 빈 결과다', () => {
        expect(layoutOnPlainTrack([])).toEqual([])
    })
})

describe('접힌 막대', () => {
    test('서로 닿지 않는 막대는 계산한 자리에 그대로 놓인다', () => {
        expect(readMarkers(layoutOnPlainTrack([50, 56, 300]))).toEqual([
            { headingIndexes: [0], markerTop: 50 },
            { headingIndexes: [1], markerTop: 56 },
            { headingIndexes: [2], markerTop: 300 },
        ])
    })

    test('막대 높이와 간격을 더한 6px 보다 가까우면 위 막대는 제자리를 지키고 아래 막대가 밀려 내려간다', () => {
        expect(MARKER_PITCH).toBe(6)
        expect(layoutOnPlainTrack([50, 50]).map((item) => item.markerTop)).toEqual([50, 50 + MARKER_PITCH])
        expect(layoutOnPlainTrack([50, 52, 53, 300]).map((item) => item.markerTop)).toEqual([50, 50 + MARKER_PITCH, 50 + MARKER_PITCH * 2, 300])
    })

    test('트랙 끝에 막힌 막대는 위로 당기고 앞 막대는 간격이 모자랄 때만 따라 올린다', () => {
        const lastMarkerTop = PLAIN_VIEWPORT_HEIGHT - MARKER_HEIGHT_PX

        expect(layoutOnPlainTrack([600, 999, 1000]).map((item) => item.markerTop)).toEqual([600, lastMarkerTop - MARKER_PITCH, lastMarkerTop])
        expect(layoutOnPlainTrack([990, 999, 1000]).map((item) => item.markerTop)).toEqual([
            lastMarkerTop - MARKER_PITCH * 2,
            lastMarkerTop - MARKER_PITCH,
            lastMarkerTop,
        ])
    })

    test('항목은 트랙 위에서 아래 순서로 나오고 같은 자리의 헤딩은 문서 순서를 따른다', () => {
        expect(layoutOnPlainTrack([300, 100, 100]).map((item) => item.headingIndexes)).toEqual([[1], [2], [0]])
    })
})

describe('펼친 라벨', () => {
    test('이웃과 닿지 않는 라벨은 자기 막대의 세로 가운데에 맞는다', () => {
        const items = layoutOnPlainTrack([100, 400])

        expect(LABEL_CENTERING_OFFSET).toBe(-10)
        expect(items.map((item) => item.labelTop - item.markerTop)).toEqual([LABEL_CENTERING_OFFSET, LABEL_CENTERING_OFFSET])
    })

    test('겹칠 라벨은 4px 간격으로 붙여 쌓고 쌓인 전체를 막대들에 가장 가깝게 옮긴다', () => {
        const [first, second] = layoutOnPlainTrack([100, 100])
        const idealTops = [100 + LABEL_CENTERING_OFFSET, 100 + MARKER_PITCH + LABEL_CENTERING_OFFSET]
        const stackTop = (idealTops[0] + idealTops[1] - LABEL_PITCH) / 2

        expect([first?.labelTop, second?.labelTop]).toEqual([stackTop, stackTop + LABEL_PITCH])
    })

    test('멀리 떨어진 라벨은 쌓인 라벨에 끌려가지 않는다', () => {
        const items = layoutOnPlainTrack([100, 100, 100, 400])

        const middleLabelTop = 100 + MARKER_PITCH + LABEL_CENTERING_OFFSET

        expect(items.slice(0, 3).map((item) => item.labelTop)).toEqual([middleLabelTop - LABEL_PITCH, middleLabelTop, middleLabelTop + LABEL_PITCH])
        expect(items[3]?.labelTop).toBe(400 + LABEL_CENTERING_OFFSET)
    })

    test('라벨은 트랙 시작보다 위로, 트랙 끝보다 아래로 나가지 않는다', () => {
        const items = layout([0, DOCUMENT_HEIGHT * 2])

        expect(items.map((item) => item.markerTop)).toEqual([TRACK_START, LAST_MARKER_TOP])
        expect(items.map((item) => item.labelTop)).toEqual([TRACK_START, LAST_LABEL_TOP])
    })

    test('buttonHeight 0 도 기본값으로 덮지 않고 그대로 쓴다', () => {
        expect(layoutOnPlainTrack([50, 58], { buttonHeight: 0 }).map((item) => item.labelTop)).toEqual([51, 59])
    })
})

describe('트랙 넘침 포개기', () => {
    test('라벨이 트랙에 다 들어가지 않으면 트랙 위에서 가장 가까운 이웃 두 항목을 하나로 포개고 다 들어가면 멈춘다', () => {
        expect(readMarkers(layoutOnSmallTrack([10, 30, 40, 70]))).toEqual([
            { headingIndexes: [0], markerTop: 10 },
            { headingIndexes: [1, 2], markerTop: 30 },
            { headingIndexes: [3], markerTop: 70 },
        ])
        expect(layoutOnSmallTrack([10, 40, 70]).map((item) => item.headingIndexes)).toEqual([[0], [1], [2]])
    })

    test('가장 가까운 이웃의 거리가 같으면 문서 앞쪽 쌍을 먼저 포갠다', () => {
        expect(readMarkers(layoutOnSmallTrack([10, 30, 50, 70]))).toEqual([
            { headingIndexes: [0, 1], markerTop: 10 },
            { headingIndexes: [2], markerTop: 50 },
            { headingIndexes: [3], markerTop: 70 },
        ])
    })

    test('다 들어갈 때까지 포개기를 반복하고 포갠 항목도 다시 이웃으로 포갠다', () => {
        expect(readMarkers(layoutOnSmallTrack([10, 30, 40, 70, 90]))).toEqual([
            { headingIndexes: [0, 1, 2], markerTop: 10 },
            { headingIndexes: [3], markerTop: 70 },
            { headingIndexes: [4], markerTop: 90 },
        ])
    })

    test('트랙 순서와 문서 순서가 다르면 거리가 같은 쌍 중 문서에서 더 앞선 헤딩을 품은 쌍을 포개고 포갠 항목은 그 헤딩 자리에 놓인다', () => {
        expect(readMarkers(layoutOnSmallTrack([50, 10, 30, 70]))).toEqual([
            { headingIndexes: [1], markerTop: 10 },
            { headingIndexes: [0, 2], markerTop: 50 },
            { headingIndexes: [3], markerTop: 70 },
        ])
    })

    test('문서에서 같은 간격의 헤딩은 트랙 위치의 소수 계산 오차와 상관없이 문서 앞쪽부터 고르게 포갠다', () => {
        const items = layout(
            Array.from({ length: EVEN_DOCUMENT_HEADING_COUNT }, (_, index) => EVEN_DOCUMENT_FIRST_TOP + index * EVEN_DOCUMENT_SECTION_HEIGHT),
            {
                documentHeight: EVEN_DOCUMENT_FIRST_TOP + EVEN_DOCUMENT_HEADING_COUNT * EVEN_DOCUMENT_SECTION_HEIGHT + EVEN_DOCUMENT_TRAILING_HEIGHT,
            },
        )

        expect(Math.floor((TRACK_LENGTH + ITEM_GAP_PX) / LABEL_PITCH)).toBe(EVEN_DOCUMENT_ITEM_COUNT)
        expect(items.map((item) => item.headingIndexes.length)).toEqual(Array.from({ length: EVEN_DOCUMENT_ITEM_COUNT }, () => 2))
    })

    test('뷰포트 900px 에 h2 200개인 긴 문서에서 포갠 항목은 겹치지 않고 모두 트랙 안에 들어간다', () => {
        const input = {
            documentTops: Array.from(
                { length: LONG_DOCUMENT_HEADING_COUNT },
                (_, index) => LONG_DOCUMENT_FIRST_TOP + index * LONG_DOCUMENT_SECTION_HEIGHT,
            ),
            documentHeight: LONG_DOCUMENT_TOTAL_HEIGHT,
            viewportHeight: VIEWPORT_HEIGHT,
            scrollOffset: SCROLL_OFFSET,
            buttonHeight: BUTTON_HEIGHT,
            trackInset: TRACK_INSET,
            minThumbLength: MIN_THUMB_LENGTH,
        }
        const items = layoutTrack(input)

        expect(readPlacementViolations(items, input)).toEqual([])
        expect(items.some((item) => item.headingIndexes.length > 1)).toBe(true)
        expect(items.filter((item, index) => item.headingIndexes[0] !== (items[index - 1]?.headingIndexes.at(-1) ?? -1) + 1)).toEqual([])
    })

    test('무작위 문서에서도 모든 헤딩이 한 번씩 들어가고 막대와 라벨은 겹치지 않으며 트랙 안에 있다', () => {
        const random = createSeededRandom(RANDOM_SEED)
        const viewportHeights = [720, 768, 900, 1440, 2160]
        const scrollOffsets = [0, 40, 44, 68, 84]
        const buttonHeights = [16, 22, 30]
        const trackInsets = [0, 4, 8]
        const minThumbLengths = [0, 28]
        const pick = <Value>(values: readonly Value[]) => values[Math.floor(random() * values.length)]
        const cases = Array.from({ length: RANDOM_CASE_COUNT }, () => {
            const viewportHeight = pick(viewportHeights)
            const documentHeight = viewportHeight + 1 + Math.floor(random() * 40000)

            return {
                documentTops: Array.from(
                    { length: 1 + Math.floor(random() * RANDOM_MAX_HEADING_COUNT) },
                    () => Math.round(random() * documentHeight * 100) / 100,
                ),
                documentHeight,
                viewportHeight,
                scrollOffset: pick(scrollOffsets),
                buttonHeight: pick(buttonHeights),
                trackInset: pick(trackInsets),
                minThumbLength: pick(minThumbLengths),
            }
        })
        const foldedCases = cases.filter((input) => layoutTrack(input).some((item) => item.headingIndexes.length > 1))

        expect(foldedCases.length).toBeGreaterThan(RANDOM_CASE_COUNT / 4)
        expect(cases.length - foldedCases.length).toBeGreaterThan(RANDOM_CASE_COUNT / 20)
        expect(cases.flatMap((input) => readPlacementViolations(layoutTrack(input), input))).toEqual([])
    })
})
