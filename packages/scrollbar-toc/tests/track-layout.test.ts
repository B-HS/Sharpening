import { describe, expect, test } from 'bun:test'
import { GROUP_ITEM_GAP_PX, layoutTrack, TRACK_INSET_PX, type TrackLayoutInput } from '../src/core/track-layout'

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

        expect(groups).toEqual([{ top: 450, itemIndexes: [0] }])
    })

    test('항목은 scrollOffset + 8px 보다 위에 놓이지 않는다', () => {
        const input = { documentTops: [0, -100], documentHeight: 4000, viewportHeight: VIEWPORT_HEIGHT, buttonHeight: DEFAULT_BUTTON_HEIGHT }

        expect(layoutTrack({ ...input, scrollOffset: 0 })[0]?.top).toBe(TRACK_INSET_PX)
        expect(layoutTrack({ ...input, scrollOffset: 100 })[0]?.top).toBe(100 + TRACK_INSET_PX)
    })

    test('음수 scrollOffset 은 그대로 위치 계산에 쓴다', () => {
        expect(layoutOnHalfScaleTrack([0], { scrollOffset: -100 })).toEqual([{ top: 50, itemIndexes: [0] }])
    })

    test('scrollOffset 이 뷰포트보다 커도 묶음은 트랙 아래 끝 위에서 시작한다', () => {
        const groups = layoutOnHalfScaleTrack([0, 400], { scrollOffset: 10000 })

        expect(groups.map((group) => group.top)).toEqual([HALF_SCALE_TRACK_BOTTOM])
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
        expect(layoutOnHalfScaleTrack([50, 55])).toEqual([{ top: 50, itemIndexes: [0, 1] }])
        expect(layoutOnHalfScaleTrack([50, 55, 60])).toEqual([{ top: 50, itemIndexes: [0, 1, 2] }])
    })

    test('차이가 buttonHeight 보다 작으면 같은 묶음, 넘으면 다른 묶음이다', () => {
        expect(layoutOnHalfScaleTrack([50, 65]).map((group) => group.itemIndexes)).toEqual([[0, 1]])
        expect(layoutOnHalfScaleTrack([50, 80.1]).map((group) => group.itemIndexes)).toEqual([[0], [1]])
    })

    test('가까운 항목과 먼 항목이 섞이면 가까운 것끼리만 묶는다', () => {
        expect(layoutOnHalfScaleTrack([50, 150, 155, 300]).map((group) => group.itemIndexes)).toEqual([[0], [1, 2], [3]])
    })

    test('buttonHeight 를 바꾸면 묶음 기준이 따라 바뀐다', () => {
        expect(layoutOnHalfScaleTrack([50, 65], { buttonHeight: 20 }).map((group) => group.itemIndexes)).toEqual([[0, 1]])
        expect(layoutOnHalfScaleTrack([50, 65], { buttonHeight: 10 }).map((group) => group.itemIndexes)).toEqual([[0], [1]])
    })

    test('buttonHeight 0 도 기본값으로 덮지 않고 그대로 쓴다', () => {
        expect(layoutOnHalfScaleTrack([50, 58], { buttonHeight: 0 })).toEqual([
            { top: 50, itemIndexes: [0] },
            { top: 58, itemIndexes: [1] },
        ])
    })

    test('뒤 묶음은 앞 묶음의 펼친 높이에 buttonHeight 만큼 띄운 곳보다 위에 놓이지 않는다', () => {
        const buttonHeight = 22
        const groups = layoutOnHalfScaleTrack([100, 110, 135], { buttonHeight })

        expect(groups).toEqual([
            { top: 100, itemIndexes: [0, 1] },
            { top: 100 + readExtent(2, buttonHeight) + buttonHeight, itemIndexes: [2] },
        ])
        expect(layoutOnHalfScaleTrack([50, 100], { buttonHeight: 30 })[1]?.top).toBe(50 + readExtent(1, 30) + 30)
    })

    test('모든 헤딩은 정확히 한 묶음에 들어간다', () => {
        const trackTops = Array.from({ length: 60 }, (_, index) => 20 + ((index * 37) % 800))
        const indexes = layoutOnHalfScaleTrack(trackTops, { buttonHeight: 22 })
            .flatMap((group) => group.itemIndexes)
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
            { top: 600, itemIndexes: [0] },
            { top: HALF_SCALE_TRACK_BOTTOM - readExtent(2, DEFAULT_BUTTON_HEIGHT), itemIndexes: [1, 2] },
        ])

        const crowded = layoutOnHalfScaleTrack([950, 990, 1000])
        expect(crowded).toEqual([
            {
                top: HALF_SCALE_TRACK_BOTTOM - readExtent(2, DEFAULT_BUTTON_HEIGHT) - DEFAULT_BUTTON_HEIGHT - readExtent(1, DEFAULT_BUTTON_HEIGHT),
                itemIndexes: [0],
            },
            { top: HALF_SCALE_TRACK_BOTTOM - readExtent(2, DEFAULT_BUTTON_HEIGHT), itemIndexes: [1, 2] },
        ])
    })

    test('펼친 묶음이 트랙에 다 들어가지 않으면 위 끝이 이겨 앞 묶음들이 트랙 위 끝에 겹친다', () => {
        const groups = layoutOnHalfScaleTrack(
            Array.from({ length: 40 }, (_, index) => 100 + index * 20),
            { buttonHeight: 22 },
        )
        const trackTop = TRACK_INSET_PX

        expect(groups.filter((group) => group.top === trackTop).length).toBeGreaterThan(1)
        expect(groups.filter((group) => group.top < trackTop || group.top > HALF_SCALE_TRACK_BOTTOM)).toEqual([])
        expect(groups.map((group) => group.top)).toEqual([...groups.map((group) => group.top)].sort((left, right) => left - right))
    })

    test('마지막 묶음이 펼친 높이로 뷰포트 아래 끝 8px 안쪽에 걸쳐도 뷰포트 안에서 끝나면 당기지 않는다', () => {
        const input = {
            documentTops: [400, 19500],
            documentHeight: 20000,
            viewportHeight: VIEWPORT_HEIGHT,
            scrollOffset: SCROLL_OFFSET,
            buttonHeight: 22,
        }
        const lastGroup = layoutTrack(input).at(-1)

        expect(lastGroup).toEqual(layoutWithOriginalAlgorithm(input).at(-1))
        expect(lastGroup?.top).toBe(((19500 - SCROLL_OFFSET) / 20000) * VIEWPORT_HEIGHT)
    })

    test('마지막 묶음이 펼친 높이로 뷰포트 아래 끝을 넘으면 아래 끝 8px 위에서 끝나게 당긴다', () => {
        const groups = layoutOnHalfScaleTrack([1009], { buttonHeight: 22 })

        expect(groups).toEqual([{ top: HALF_SCALE_TRACK_BOTTOM - 22, itemIndexes: [0] }])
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
        expect(fittingCases.filter((input) => !Bun.deepEquals(layoutTrack(input), layoutWithOriginalAlgorithm(input)))).toEqual([])
    })
})
