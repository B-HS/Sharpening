import { describe, expect, test } from 'bun:test'
import { GROUP_ITEM_GAP_PX, layoutTrack, TRACK_INSET_PX, type TrackGroup, type TrackLayoutInput } from '../src/core/track-layout'

const VIEWPORT_HEIGHT = 900
const TRACK_BOTTOM = VIEWPORT_HEIGHT - TRACK_INSET_PX
const HALF_SCALE_VIEWPORT_HEIGHT = 1024
const HALF_SCALE_TRACK_BOTTOM = HALF_SCALE_VIEWPORT_HEIGHT - TRACK_INSET_PX
const DEFAULT_BUTTON_HEIGHT = 16
const SCROLL_OFFSET = 44
const REFERENCE_CASE_COUNT = 2000
const REFERENCE_SEED = 20261205
const LCG_MULTIPLIER = 1103515245
const LCG_INCREMENT = 12345
const LCG_MODULUS = 2 ** 31

const layoutOnHalfScaleTrack = (trackTops: readonly number[], overrides: Partial<TrackLayoutInput> = {}) =>
    layoutTrack({
        documentTops: trackTops.map((top) => top * 2),
        documentHeight: HALF_SCALE_VIEWPORT_HEIGHT * 2,
        viewportHeight: HALF_SCALE_VIEWPORT_HEIGHT,
        scrollOffset: 0,
        buttonHeight: DEFAULT_BUTTON_HEIGHT,
        ...overrides,
    })

const readExtent = (itemCount: number, buttonHeight: number) => itemCount * (buttonHeight + GROUP_ITEM_GAP_PX) - GROUP_ITEM_GAP_PX

const toOriginalShape = (groups: readonly TrackGroup[]) =>
    groups.map(({ top, items }) => ({ top, itemIndexes: items.map((item) => (item.length === 1 ? item[0] : item)) }))

const readItemHeadingIndexes = (groups: readonly TrackGroup[]) => groups.map((group) => group.items)

const layoutWithOriginalAlgorithm = ({ documentTops, documentHeight, viewportHeight, scrollOffset, buttonHeight }: TrackLayoutInput) => {
    const fixedTops = documentTops.map((top) =>
        Math.max(scrollOffset + TRACK_INSET_PX, Math.min((top + -scrollOffset) / documentHeight, 1) * viewportHeight),
    )
    const groups = fixedTops.reduce<{ top: number; itemIndexes: number[] }[]>((found, fixedTop, index) => {
        const existing = found.find((group) => Math.abs(group.top - fixedTop) < buttonHeight)
        return existing
            ? found.map((group) => (group === existing ? { ...group, itemIndexes: [...group.itemIndexes, index] } : group))
            : [...found, { top: fixedTop, itemIndexes: [index] }]
    }, [])

    return groups
        .sort((left, right) => left.top - right.top)
        .reduce<{ top: number; itemIndexes: number[] }[]>((placed, group) => {
            const previous = placed.at(-1)
            const previousBottom = previous ? previous.top + previous.itemIndexes.length * (buttonHeight + 4) - 4 : undefined
            return [
                ...placed,
                previousBottom !== undefined && group.top < previousBottom + buttonHeight ? { ...group, top: previousBottom + buttonHeight } : group,
            ]
        }, [])
}

const createSeededRandom = (seed: number) => {
    let state = seed

    return () => {
        state = (state * LCG_MULTIPLIER + LCG_INCREMENT) % LCG_MODULUS
        return state / LCG_MODULUS
    }
}

describe('트랙 매핑', () => {
    test('항목 위치는 (문서 위치 - scrollOffset) / 문서 높이 × 뷰포트 높이다', () => {
        const groups = layoutTrack({
            documentTops: [2044],
            documentHeight: 4000,
            viewportHeight: VIEWPORT_HEIGHT,
            scrollOffset: SCROLL_OFFSET,
            buttonHeight: DEFAULT_BUTTON_HEIGHT,
        })

        expect(groups).toEqual([{ top: 450, items: [[0]] }])
    })

    test('항목은 scrollOffset + 8px 보다 위에 놓이지 않는다', () => {
        const input = { documentTops: [0, -100], documentHeight: 4000, viewportHeight: VIEWPORT_HEIGHT, buttonHeight: DEFAULT_BUTTON_HEIGHT }

        expect(layoutTrack({ ...input, scrollOffset: 0 })[0]?.top).toBe(TRACK_INSET_PX)
        expect(layoutTrack({ ...input, scrollOffset: 100 })[0]?.top).toBe(100 + TRACK_INSET_PX)
    })

    test('음수 scrollOffset 은 그대로 위치 계산에 쓴다', () => {
        expect(layoutOnHalfScaleTrack([0], { scrollOffset: -100 })).toEqual([{ top: 50, items: [[0]] }])
    })

    test('scrollOffset 이 뷰포트보다 커 트랙에 인디케이터 하나도 들어가지 않으면 모든 헤딩을 하나로 포개어 트랙 아래 끝에서 시작한다', () => {
        const groups = layoutOnHalfScaleTrack([0, 400], { scrollOffset: 10000 })

        expect(groups).toEqual([{ top: HALF_SCALE_TRACK_BOTTOM, items: [[0, 1]] }])
    })

    test('문서가 스크롤되지 않으면 묶음을 만들지 않는다', () => {
        expect(layoutOnHalfScaleTrack([100], { documentHeight: HALF_SCALE_VIEWPORT_HEIGHT })).toEqual([])
        expect(layoutOnHalfScaleTrack([100], { documentHeight: HALF_SCALE_VIEWPORT_HEIGHT - 1 })).toEqual([])
    })

    test('헤딩이 없으면 빈 결과다', () => {
        expect(layoutOnHalfScaleTrack([])).toEqual([])
    })
})

describe('묶음', () => {
    test('트랙 위치가 buttonHeight 보다 가까운 항목은 한 묶음에 문서 순서로 쌓인다', () => {
        expect(layoutOnHalfScaleTrack([50, 55])).toEqual([{ top: 50, items: [[0], [1]] }])
        expect(layoutOnHalfScaleTrack([50, 55, 60])).toEqual([{ top: 50, items: [[0], [1], [2]] }])
    })

    test('차이가 buttonHeight 보다 작으면 같은 묶음, 넘으면 다른 묶음이다', () => {
        expect(readItemHeadingIndexes(layoutOnHalfScaleTrack([50, 65]))).toEqual([[[0], [1]]])
        expect(readItemHeadingIndexes(layoutOnHalfScaleTrack([50, 80.1]))).toEqual([[[0]], [[1]]])
    })

    test('가까운 항목과 먼 항목이 섞이면 가까운 것끼리만 묶는다', () => {
        expect(readItemHeadingIndexes(layoutOnHalfScaleTrack([50, 150, 155, 300]))).toEqual([[[0]], [[1], [2]], [[3]]])
    })

    test('buttonHeight 를 바꾸면 묶음 기준이 따라 바뀐다', () => {
        expect(readItemHeadingIndexes(layoutOnHalfScaleTrack([50, 65], { buttonHeight: 20 }))).toEqual([[[0], [1]]])
        expect(readItemHeadingIndexes(layoutOnHalfScaleTrack([50, 65], { buttonHeight: 10 }))).toEqual([[[0]], [[1]]])
    })

    test('buttonHeight 0 도 기본값으로 덮지 않고 그대로 쓴다', () => {
        expect(layoutOnHalfScaleTrack([50, 58], { buttonHeight: 0 })).toEqual([
            { top: 50, items: [[0]] },
            { top: 58, items: [[1]] },
        ])
    })

    test('뒤 묶음은 앞 묶음의 펼친 높이에 buttonHeight 만큼 띄운 곳보다 위에 놓이지 않는다', () => {
        const buttonHeight = 22
        const groups = layoutOnHalfScaleTrack([100, 110, 135], { buttonHeight })

        expect(groups).toEqual([
            { top: 100, items: [[0], [1]] },
            { top: 100 + readExtent(2, buttonHeight) + buttonHeight, items: [[2]] },
        ])
        expect(layoutOnHalfScaleTrack([50, 100], { buttonHeight: 30 })[1]?.top).toBe(50 + readExtent(1, 30) + 30)
    })

    test('모든 헤딩은 정확히 한 묶음에 들어간다', () => {
        const trackTops = Array.from({ length: 60 }, (_, index) => 20 + ((index * 37) % 800))
        const indexes = layoutOnHalfScaleTrack(trackTops, { buttonHeight: 22 })
            .flatMap((group) => group.items.flat())
            .sort((left, right) => left - right)

        expect(indexes).toEqual(trackTops.map((_, index) => index))
    })
})

describe('트랙 상하한', () => {
    test('헤딩 200개짜리 긴 문서에서도 모든 묶음이 트랙 안에서 시작한다', () => {
        const groups = layoutTrack({
            documentTops: Array.from({ length: 200 }, (_, index) => 200 + index * 295),
            documentHeight: 60000,
            viewportHeight: VIEWPORT_HEIGHT,
            scrollOffset: SCROLL_OFFSET,
            buttonHeight: 22,
        })

        expect(groups.length).toBeGreaterThan(1)
        expect(groups.filter((group) => group.top < SCROLL_OFFSET + TRACK_INSET_PX || group.top > TRACK_BOTTOM)).toEqual([])
    })

    test('마지막 묶음이 펼친 높이로 트랙 아래 끝을 넘으면 넘친 만큼만 위로 당기고 앞 묶음은 간격이 모자랄 때만 따라 올린다', () => {
        const groups = layoutOnHalfScaleTrack([600, 990, 1000])

        expect(groups).toEqual([
            { top: 600, items: [[0]] },
            { top: HALF_SCALE_TRACK_BOTTOM - readExtent(2, DEFAULT_BUTTON_HEIGHT), items: [[1], [2]] },
        ])

        const crowded = layoutOnHalfScaleTrack([950, 990, 1000])
        expect(crowded).toEqual([
            {
                top: HALF_SCALE_TRACK_BOTTOM - readExtent(2, DEFAULT_BUTTON_HEIGHT) - DEFAULT_BUTTON_HEIGHT - readExtent(1, DEFAULT_BUTTON_HEIGHT),
                items: [[0]],
            },
            { top: HALF_SCALE_TRACK_BOTTOM - readExtent(2, DEFAULT_BUTTON_HEIGHT), items: [[1], [2]] },
        ])
    })

    test('마지막 묶음이 펼친 높이로 뷰포트 아래 끝 8px 안쪽에 걸쳐도 뷰포트 안에서 끝나면 당기지 않는다', () => {
        const input = {
            documentTops: [400, 19500],
            documentHeight: 20000,
            viewportHeight: VIEWPORT_HEIGHT,
            scrollOffset: SCROLL_OFFSET,
            buttonHeight: 22,
        }
        const lastGroup = toOriginalShape(layoutTrack(input)).at(-1)

        expect(lastGroup).toEqual(layoutWithOriginalAlgorithm(input).at(-1))
        expect(lastGroup?.top).toBe(((19500 - SCROLL_OFFSET) / 20000) * VIEWPORT_HEIGHT)
    })

    test('마지막 묶음이 펼친 높이로 뷰포트 아래 끝을 넘으면 아래 끝 8px 위에서 끝나게 당긴다', () => {
        const groups = layoutOnHalfScaleTrack([1009], { buttonHeight: 22 })

        expect(groups).toEqual([{ top: HALF_SCALE_TRACK_BOTTOM - 22, items: [[0]] }])
    })

    test('뷰포트 안에 들어오는 배치는 원래 알고리즘과 같은 값을 낸다', () => {
        const random = createSeededRandom(REFERENCE_SEED)
        const viewportHeights = [720, 768, 900, 1440, 2160]
        const scrollOffsets = [0, 40, 44, 68, 84]
        const buttonHeights = [16, 22, 30]
        const cases = Array.from({ length: REFERENCE_CASE_COUNT }, () => {
            const viewportHeight = viewportHeights[Math.floor(random() * viewportHeights.length)] ?? VIEWPORT_HEIGHT
            const documentHeight = viewportHeight + 1 + Math.floor(random() * 20000)
            const itemCount = 1 + Math.floor(random() * 25)

            return {
                documentTops: Array.from({ length: itemCount }, () => Math.round(random() * documentHeight * 100) / 100).sort(
                    (left, right) => left - right,
                ),
                documentHeight,
                viewportHeight,
                scrollOffset: scrollOffsets[Math.floor(random() * scrollOffsets.length)] ?? 0,
                buttonHeight: buttonHeights[Math.floor(random() * buttonHeights.length)] ?? DEFAULT_BUTTON_HEIGHT,
            }
        })
        const fittingCases = cases.filter((input) => {
            const last = layoutWithOriginalAlgorithm(input).at(-1)
            return last !== undefined && last.top + readExtent(last.itemIndexes.length, input.buttonHeight) <= input.viewportHeight
        })

        expect(fittingCases.length).toBeGreaterThan(REFERENCE_CASE_COUNT / 2)
        expect(fittingCases.filter((input) => !Bun.deepEquals(toOriginalShape(layoutTrack(input)), layoutWithOriginalAlgorithm(input)))).toEqual([])
    })
})

const SMALL_VIEWPORT_HEIGHT = 100
const LONG_DOCUMENT_HEADING_COUNT = 200
const LONG_DOCUMENT_FIRST_TOP = 444
const LONG_DOCUMENT_SECTION_HEIGHT = 320
const LONG_DOCUMENT_HEIGHT = 72000
const LONG_DOCUMENT_BUTTON_HEIGHT = 22
const OVERFLOW_CASE_COUNT = 300
const OVERFLOW_SEED = 20261206
const OVERFLOW_MIN_HEADING_COUNT = 30
const OVERFLOW_MAX_EXTRA_HEADING_COUNT = 270
const EVEN_DOCUMENT_HEADING_COUNT = 64
const EVEN_DOCUMENT_FIRST_TOP = 3000
const EVEN_DOCUMENT_TRAILING_HEIGHT = 900
const EVEN_DOCUMENT_QUADRUPLE_ITEM_COUNT = 13
const EVEN_DOCUMENT_DOUBLE_ITEM_COUNT = 6

const layoutOnSmallTrack = (trackTops: readonly number[]) =>
    layoutTrack({
        documentTops: trackTops.map((top) => top * 2),
        documentHeight: SMALL_VIEWPORT_HEIGHT * 2,
        viewportHeight: SMALL_VIEWPORT_HEIGHT,
        scrollOffset: 0,
        buttonHeight: DEFAULT_BUTTON_HEIGHT,
    })

const readPlacementViolations = (groups: readonly TrackGroup[], { documentTops, viewportHeight, scrollOffset, buttonHeight }: TrackLayoutInput) => {
    const trackTop = scrollOffset + TRACK_INSET_PX
    const sortHeadingIndexes = (indexes: readonly number[]) => [...indexes].sort((left, right) => left - right)
    const headingIndexes = sortHeadingIndexes(groups.flatMap((group) => group.items.flat()))
    const hasEveryHeadingOnce = Bun.deepEquals(
        headingIndexes,
        documentTops.map((_, index) => index),
    )
    const unorderedItems = groups.flatMap((group) => group.items.filter((item) => !Bun.deepEquals(item, sortHeadingIndexes(item))))
    const extents = groups.map((group) => ({ top: group.top, bottom: group.top + readExtent(group.items.length, buttonHeight) }))

    return [
        ...(hasEveryHeadingOnce ? [] : ['모든 헤딩이 정확히 한 항목에 들어가지 않음']),
        ...unorderedItems.map((item) => `문서 순서가 아닌 항목 ${item.join(',')}`),
        ...extents.filter((extent) => extent.top < trackTop).map((extent) => `트랙 위 끝을 넘는 묶음 top ${extent.top}`),
        ...extents.filter((extent) => extent.bottom > viewportHeight).map((extent) => `뷰포트 아래 끝을 넘는 묶음 bottom ${extent.bottom}`),
        ...extents.slice(1).flatMap((extent, index) => {
            const previous = extents[index]

            return previous !== undefined && extent.top < previous.bottom + buttonHeight
                ? [`간격이 모자란 묶음 ${previous.bottom} -> ${extent.top}`]
                : []
        }),
    ]
}

describe('트랙 넘침 포개기', () => {
    test('펼친 묶음이 트랙에 다 들어가지 않으면 트랙 위에서 가장 가까운 이웃 두 항목을 하나로 포개고 다 들어가면 멈춘다', () => {
        expect(layoutOnSmallTrack([10, 30, 40, 70])).toEqual([
            { top: 10, items: [[0]] },
            { top: 42, items: [[1, 2]] },
            { top: 74, items: [[3]] },
        ])
    })

    test('가장 가까운 이웃의 거리가 같으면 문서 앞쪽 쌍을 먼저 포갠다', () => {
        expect(layoutOnSmallTrack([10, 30, 50, 70])).toEqual([
            { top: 10, items: [[0, 1]] },
            { top: 50, items: [[2]] },
            { top: 82, items: [[3]] },
        ])
    })

    test('다 들어갈 때까지 포개기를 반복하고 포갠 항목도 다시 이웃으로 포갠다', () => {
        expect(layoutOnSmallTrack([10, 30, 40, 70, 90])).toEqual([
            { top: 10, items: [[0, 1, 2]] },
            { top: 44, items: [[3]] },
            { top: 76, items: [[4]] },
        ])
    })

    test('문서에서 같은 간격의 헤딩은 트랙 위치의 소수 계산 오차와 상관없이 문서 앞쪽부터 고르게 포갠다', () => {
        const groups = layoutTrack({
            documentTops: Array.from(
                { length: EVEN_DOCUMENT_HEADING_COUNT },
                (_, index) => EVEN_DOCUMENT_FIRST_TOP + index * LONG_DOCUMENT_SECTION_HEIGHT,
            ),
            documentHeight: EVEN_DOCUMENT_FIRST_TOP + EVEN_DOCUMENT_HEADING_COUNT * LONG_DOCUMENT_SECTION_HEIGHT + EVEN_DOCUMENT_TRAILING_HEIGHT,
            viewportHeight: VIEWPORT_HEIGHT,
            scrollOffset: SCROLL_OFFSET,
            buttonHeight: LONG_DOCUMENT_BUTTON_HEIGHT,
        })

        expect(groups.flatMap((group) => group.items.map((item) => item.length))).toEqual([
            ...Array.from({ length: EVEN_DOCUMENT_QUADRUPLE_ITEM_COUNT }, () => 4),
            ...Array.from({ length: EVEN_DOCUMENT_DOUBLE_ITEM_COUNT }, () => 2),
        ])
    })

    test('트랙 순서와 문서 순서가 다르면 거리가 같은 쌍 중 문서에서 더 앞선 헤딩을 품은 쌍을 포개고 포갠 항목은 그 헤딩 자리에 놓인다', () => {
        expect(layoutOnSmallTrack([50, 10, 30, 70])).toEqual([
            { top: 10, items: [[1]] },
            { top: 50, items: [[0, 2]] },
            { top: 82, items: [[3]] },
        ])
    })

    test('뷰포트 900px 에 h2 200개인 긴 문서에서 포갠 묶음은 겹치지 않고 모두 트랙 안에 들어간다', () => {
        const input = {
            documentTops: Array.from(
                { length: LONG_DOCUMENT_HEADING_COUNT },
                (_, index) => LONG_DOCUMENT_FIRST_TOP + index * LONG_DOCUMENT_SECTION_HEIGHT,
            ),
            documentHeight: LONG_DOCUMENT_HEIGHT,
            viewportHeight: VIEWPORT_HEIGHT,
            scrollOffset: SCROLL_OFFSET,
            buttonHeight: LONG_DOCUMENT_BUTTON_HEIGHT,
        }
        const groups = layoutTrack(input)
        const items = groups.flatMap((group) => group.items)

        expect(readPlacementViolations(groups, input)).toEqual([])
        expect(items.some((item) => item.length > 1)).toBe(true)
        expect(items.filter((item, index) => item[0] !== (items[index - 1]?.at(-1) ?? -1) + 1)).toEqual([])
    })

    test('무작위로 넘치는 문서에서도 모든 헤딩이 한 번씩 들어가고 묶음은 겹치지 않으며 트랙 안에 있다', () => {
        const random = createSeededRandom(OVERFLOW_SEED)
        const buttonHeights = [16, 22, 30]
        const cases = Array.from({ length: OVERFLOW_CASE_COUNT }, () => {
            const itemCount = OVERFLOW_MIN_HEADING_COUNT + Math.floor(random() * OVERFLOW_MAX_EXTRA_HEADING_COUNT)

            return {
                documentTops: Array.from({ length: itemCount }, () => Math.floor(random() * HALF_SCALE_VIEWPORT_HEIGHT) * 2),
                documentHeight: HALF_SCALE_VIEWPORT_HEIGHT * 2,
                viewportHeight: HALF_SCALE_VIEWPORT_HEIGHT,
                scrollOffset: 0,
                buttonHeight: buttonHeights[Math.floor(random() * buttonHeights.length)] ?? DEFAULT_BUTTON_HEIGHT,
            }
        })
        const foldedCases = cases.filter((input) => layoutTrack(input).some((group) => group.items.some((item) => item.length > 1)))

        expect(foldedCases.length).toBeGreaterThan(OVERFLOW_CASE_COUNT / 2)
        expect(cases.flatMap((input) => readPlacementViolations(layoutTrack(input), input))).toEqual([])
    })
})
