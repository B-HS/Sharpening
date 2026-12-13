import { afterEach, describe, expect, spyOn, test } from 'bun:test'
import { MARKER_HEIGHT_PX } from '../src/core/track-layout'
import { createScrollbarToc, type ScrollbarTocController } from '../src/dom/create-scrollbar-toc'
import {
    emulateReducedMotion,
    mountArticle,
    placeHeading,
    readIndicatorItems,
    recordWindowScrolls,
    scrollWindowTo,
    setDocumentHeight,
    useDomEnvironment,
    VIEWPORT_HEIGHT_PX,
    waitForFrame,
} from './support/dom-environment'

useDomEnvironment()

const DOCUMENT_HEIGHT_PX = 4000
const MAX_SCROLL_Y = DOCUMENT_HEIGHT_PX - VIEWPORT_HEIGHT_PX
const SCROLL_OFFSET = 44
const ITEM_SELECTOR = '[data-bscroll-toc="true"]'
const INDICATOR_SELECTOR = '[data-slot="scrollbar-toc"]'
const LABEL_OFFSET_PROPERTY = '--scrollbar-toc-label-offset'
const DEFAULT_TRACK_INSET_PX = 8
const SCROLLBAR_TRACK_MARGIN_PX = 4
const SCROLLBAR_MIN_THUMB_LENGTH_PX = 28
const POSITION_PRECISION_DIGITS = 6
const PLACEMENT_TOLERANCE_PX = 1e-6
const ITEM_STYLE_PATTERN = /^position: fixed; top: -?[\d.]+px; right: 8px; --scrollbar-toc-label-offset: -?[\d.e-]+px;$/
const IDLE_WAIT_MS = 20
const ARTICLE = [
    { tag: 'h1', text: 'Title', documentTop: 300 },
    { tag: 'h2', text: 'Install', documentTop: 1200 },
    { tag: 'h3', text: 'Usage', documentTop: 2400 },
] as const
const HEADING_COUNT_ATTRIBUTE = 'data-heading-count'
const FOLDED_HEADING_COUNT = 60
const FOLDED_FIRST_TOP_PX = 100
const FOLDED_SECTION_HEIGHT_PX = 60
const FOLDED_BUTTON_HEIGHT_PX = 22
const FOLDED_ARTICLE = Array.from({ length: FOLDED_HEADING_COUNT }, (_, index) => ({
    text: `Section ${index}`,
    documentTop: FOLDED_FIRST_TOP_PX + index * FOLDED_SECTION_HEIGHT_PX,
}))
const FOCUSED_FOLD_HEADING_INDEX = 22

type IndicatorRange = {
    item: HTMLElement
    label: string
    start: number
    count: number
    end: number
}

const readIndicatorRanges = () =>
    Array.from(document.querySelectorAll<HTMLElement>(ITEM_SELECTOR)).reduce<IndicatorRange[]>((ranges, item) => {
        const start = ranges.at(-1)?.end ?? 0
        const count = Number(item.getAttribute(HEADING_COUNT_ATTRIBUTE) ?? 1)

        return [...ranges, { item, label: item.textContent, start, count, end: start + count }]
    }, [])

const controllers: ScrollbarTocController[] = []

const create = (...args: Parameters<typeof createScrollbarToc>) => {
    const controller = createScrollbarToc(...args)
    controllers.push(controller)

    return controller
}

const mountScrollableArticle = (headings: Parameters<typeof mountArticle>[0] = ARTICLE) => {
    setDocumentHeight(DOCUMENT_HEIGHT_PX)

    return mountArticle(headings)
}

const findItem = (label: string) => {
    const item = Array.from(document.querySelectorAll(ITEM_SELECTOR)).find((element) => element.textContent === label)

    if (!(item instanceof HTMLButtonElement)) {
        throw new Error(`${label} 항목이 없습니다`)
    }

    return item
}

const readActiveLabels = () => readIndicatorItems().flatMap((item) => (item.isActive ? [item.label] : []))

const countAnimationFrameRequests = async (task: () => void) => {
    const originalRequestAnimationFrame = window.requestAnimationFrame
    const requestAnimationFrame = originalRequestAnimationFrame.bind(window)
    let requestCount = 0
    window.requestAnimationFrame = (callback: FrameRequestCallback) => {
        requestCount += 1
        return requestAnimationFrame(callback)
    }
    task()
    await new Promise((resolve) => setTimeout(resolve, IDLE_WAIT_MS))
    window.requestAnimationFrame = originalRequestAnimationFrame

    return requestCount
}

afterEach(() => {
    controllers.splice(0).forEach((controller) => controller.destroy())
})

describe('인디케이터 생성과 정리', () => {
    test('컨테이너의 헤딩마다 수준이 표시된 항목을 body 끝의 인디케이터 요소 하나에 담는다', () => {
        const { article } = mountScrollableArticle()
        create(article)

        expect(readIndicatorItems()).toEqual([
            { label: 'Title', level: '1', isActive: false },
            { label: 'Install', level: '2', isActive: false },
            { label: 'Usage', level: '3', isActive: false },
        ])
        const indicators = Array.from(document.querySelectorAll(INDICATOR_SELECTOR))

        expect(indicators.length).toBe(1)
        expect(indicators[0] === document.body.lastElementChild).toBe(true)
        expect(document.querySelectorAll(`${INDICATOR_SELECTOR} > ${ITEM_SELECTOR}`).length).toBe(ARTICLE.length)
    })

    test('헤딩이 없어도 예외 없이 아무것도 그리지 않는다', () => {
        const { article } = mountScrollableArticle([])

        expect(() => create(article)).not.toThrow()
        expect(document.querySelectorAll(INDICATOR_SELECTOR).length).toBe(0)
    })

    test('문서가 스크롤되지 않으면 그리지 않는다', () => {
        setDocumentHeight(VIEWPORT_HEIGHT_PX)
        create(mountArticle(ARTICLE).article)

        expect(document.querySelectorAll(ITEM_SELECTOR).length).toBe(0)
    })

    test('제외한 수준의 헤딩은 그리지 않는다', () => {
        create(mountScrollableArticle().article, { exceptLevels: [1, 3] })

        expect(readIndicatorItems().map((item) => item.label)).toEqual(['Install'])
    })

    test('destroy 는 인디케이터를 지우고 여러 번 불러도 안전하다', () => {
        const controller = create(mountScrollableArticle().article)
        controller.destroy()
        controller.destroy()
        controller.refresh()

        expect(document.querySelectorAll(INDICATOR_SELECTOR).length).toBe(0)
    })

    test('destroy 는 window 에 붙인 리스너를 모두 뗀다', () => {
        const { article } = mountScrollableArticle()
        const addSpy = spyOn(window, 'addEventListener')
        const removeSpy = spyOn(window, 'removeEventListener')
        const controller = create(article)
        const added = addSpy.mock.calls.map(([type, listener]) => ({ type, listener }))
        controller.destroy()
        const removed = removeSpy.mock.calls.map(([type, listener]) => ({ type, listener }))
        addSpy.mockRestore()
        removeSpy.mockRestore()

        expect(added.length).toBeGreaterThan(0)
        expect(
            added
                .filter((entry) => !removed.some((candidate) => candidate.type === entry.type && candidate.listener === entry.listener))
                .map((entry) => entry.type),
        ).toEqual([])
    })

    test('destroy 는 예약된 재계산을 취소한다', async () => {
        const controller = create(mountScrollableArticle().article)
        window.dispatchEvent(new Event('resize'))
        controller.destroy()
        await waitForFrame()

        expect(document.querySelectorAll(INDICATOR_SELECTOR).length).toBe(0)
    })

    test('같은 컨테이너의 두 인스턴스는 서로 독립적이고 정리한 인스턴스의 항목만 사라진다', () => {
        const { article } = mountScrollableArticle()
        const first = create(article)
        create(article, { exceptLevels: [1, 3] })
        expect(document.querySelectorAll(ITEM_SELECTOR).length).toBe(4)

        first.destroy()

        expect(readIndicatorItems().map((item) => item.label)).toEqual(['Install'])
    })

    test('컨테이너가 문서에서 떨어지면 refresh 는 인디케이터를 지운다', () => {
        const { article } = mountScrollableArticle()
        const controller = create(article)
        article.remove()
        controller.refresh()

        expect(document.querySelectorAll(INDICATOR_SELECTOR).length).toBe(0)
    })

    test('전역 history 를 바꾸지 않는다', () => {
        const { pushState, replaceState } = history
        create(mountScrollableArticle().article).destroy()

        expect({ pushState: history.pushState, replaceState: history.replaceState }).toEqual({ pushState, replaceState })
    })

    test('변화가 없으면 requestAnimationFrame 을 예약하지 않는다', async () => {
        const { article } = mountScrollableArticle()

        expect(await countAnimationFrameRequests(() => create(article))).toBe(0)
    })

    test('body 를 컨테이너로 써도 자기 인디케이터 요소를 붙이고 떼는 변화로는 다시 그리지 않는다', async () => {
        mountScrollableArticle()

        expect(await countAnimationFrameRequests(() => create(document.body).refresh())).toBe(0)
        expect(document.querySelectorAll(ITEM_SELECTOR).length).toBe(ARTICLE.length)
    })

    test('body 를 컨테이너로 쓰는 인스턴스 둘이 서로의 인디케이터 요소 변화로 다시 그리지 않는다', async () => {
        mountScrollableArticle()

        expect(
            await countAnimationFrameRequests(() => {
                create(document.body)
                create(document.body, { inlineEndOffset: 40 })
            }),
        ).toBe(0)
        expect(document.querySelectorAll(ITEM_SELECTOR).length).toBe(ARTICLE.length * 2)
    })
})

describe('컨테이너 함수', () => {
    const findArticle = () => document.querySelector<HTMLElement>('article')

    test('컨테이너가 교체되면 다시 그릴 때 새 컨테이너의 헤딩을 그린다', () => {
        const { article } = mountScrollableArticle()
        const controller = create(findArticle)
        article.remove()
        mountArticle([{ text: 'Replaced', documentTop: 1500 }])
        controller.refresh()

        expect(readIndicatorItems().map((item) => item.label)).toEqual(['Replaced'])
    })

    test('처음에 컨테이너가 없으면 그리지 않고 나중에 생긴 컨테이너를 창 크기 변화 뒤에 그린다', async () => {
        setDocumentHeight(DOCUMENT_HEIGHT_PX)
        expect(() => create(findArticle)).not.toThrow()
        expect(document.querySelectorAll(INDICATOR_SELECTOR).length).toBe(0)

        mountArticle(ARTICLE)
        window.dispatchEvent(new Event('resize'))
        await waitForFrame()
        await waitForFrame()

        expect(readIndicatorItems().map((item) => item.label)).toEqual(['Title', 'Install', 'Usage'])
    })

    test('교체된 새 컨테이너의 내용 변화를 관찰하고 떨어진 이전 컨테이너의 변화는 무시한다', async () => {
        const { article } = mountScrollableArticle()
        const controller = create(findArticle)
        article.remove()
        const { article: replacedArticle } = mountArticle([{ text: 'Replaced', documentTop: 1500 }])
        controller.refresh()

        expect(await countAnimationFrameRequests(() => article.append(document.createElement('p')))).toBe(0)

        const added = document.createElement('h2')
        added.textContent = 'Added'
        placeHeading(added, 3200)
        replacedArticle.append(added)
        await waitForFrame()
        await waitForFrame()

        expect(readIndicatorItems().map((item) => item.label)).toEqual(['Replaced', 'Added'])
    })
})

describe('클릭 이동', () => {
    test('scrollOffset 을 넘기지 않으면 html 의 scroll-padding-top 계산값만큼 띄운 곳으로 이동한다', () => {
        const style = document.createElement('style')
        style.textContent = 'html { scroll-padding-top: 84px; }'
        document.head.append(style)
        create(mountScrollableArticle().article)
        const scrolls = recordWindowScrolls()
        findItem('Install').click()
        scrolls.restore()

        expect(scrolls.readOptions().map((options) => options.top)).toEqual([1200 - 84])
    })

    test('scrollOffset 을 넘기면 그 값만큼 띄운다', () => {
        create(mountScrollableArticle().article, { scrollOffset: 100 })
        const scrolls = recordWindowScrolls()
        findItem('Install').click()
        scrolls.restore()

        expect(scrolls.readOptions().map((options) => options.top)).toEqual([1100])
    })

    test('렌더 뒤 헤딩이 움직여도 클릭 시점의 헤딩 위치로 이동한다', () => {
        const { article, headings } = mountScrollableArticle()
        create(article, { scrollOffset: SCROLL_OFFSET })
        const installHeading = headings[1]
        if (installHeading === undefined) throw new Error('Install 헤딩이 없습니다')
        placeHeading(installHeading, 800)
        const scrolls = recordWindowScrolls()
        findItem('Install').click()
        scrolls.restore()

        expect(scrolls.readOptions().map((options) => options.top)).toEqual([800 - SCROLL_OFFSET])
    })

    test('소수 위치 헤딩은 내림한 목표로 이동하고 최대 스크롤을 넘지 않는다', () => {
        create(
            mountScrollableArticle([
                { text: 'Fraction', documentTop: 1200.78 },
                { text: 'Tail', documentTop: 3990 },
            ]).article,
            { scrollOffset: SCROLL_OFFSET },
        )
        const scrolls = recordWindowScrolls()
        findItem('Fraction').click()
        findItem('Tail').click()
        scrolls.restore()

        expect(scrolls.readOptions().map((options) => options.top)).toEqual([1156, MAX_SCROLL_Y])
    })

    test('같은 텍스트의 헤딩이 화면 순서와 문서 순서가 달라도 누른 항목의 헤딩으로 이동한다', () => {
        create(
            mountScrollableArticle([
                { text: 'Same', documentTop: 3000 },
                { text: 'Same', documentTop: 300 },
            ]).article,
            { scrollOffset: SCROLL_OFFSET },
        )
        const [upperItem] = Array.from(document.querySelectorAll<HTMLElement>(ITEM_SELECTOR)).sort(
            (left, right) => readItemTop(left) - readItemTop(right),
        )
        const scrolls = recordWindowScrolls()
        upperItem?.click()
        scrolls.restore()

        expect(scrolls.readOptions().map((options) => options.top)).toEqual([300 - SCROLL_OFFSET])
    })

    test('항목 클릭은 document 의 버블 단계 클릭 리스너에도 전달된다', () => {
        create(mountScrollableArticle().article)
        const scrolls = recordWindowScrolls()
        let bubbledClickCount = 0
        const handleClick = () => {
            bubbledClickCount += 1
        }
        document.addEventListener('click', handleClick)
        findItem('Install').click()
        document.removeEventListener('click', handleClick)
        scrolls.restore()

        expect(bubbledClickCount).toBe(1)
    })

    test('동작 줄이기 설정이면 즉시 이동하고 아니면 부드럽게 이동한다', () => {
        create(mountScrollableArticle().article)
        const scrolls = recordWindowScrolls()
        findItem('Install').click()
        const restoreMotion = emulateReducedMotion()
        findItem('Install').click()
        restoreMotion()
        scrolls.restore()

        expect(scrolls.readOptions().map((options) => options.behavior)).toEqual(['smooth', 'instant'])
    })

    test('scrollBehavior 를 넘기면 동작 줄이기 설정보다 우선한다', () => {
        create(mountScrollableArticle().article, { scrollBehavior: 'smooth' })
        const scrolls = recordWindowScrolls()
        const restoreMotion = emulateReducedMotion()
        findItem('Install').click()
        restoreMotion()
        scrolls.restore()

        expect(scrolls.readOptions().map((options) => options.behavior)).toEqual(['smooth'])
    })
})

const readItemTop = (item: HTMLElement) => Number.parseFloat(item.style.top)

const readLabelTop = (item: HTMLElement) => readItemTop(item) + Number.parseFloat(item.style.getPropertyValue(LABEL_OFFSET_PROPERTY))

const readItems = () => Array.from(document.querySelectorAll<HTMLElement>(ITEM_SELECTOR))

describe('배치', () => {
    test('항목은 오른쪽 끝에서 inlineEndOffset 만큼 띄우고 오른쪽에서 왼쪽으로 쓰는 문서에서는 왼쪽 끝에서 띄운다', () => {
        const { article } = mountScrollableArticle()
        const controller = create(article, { inlineEndOffset: 8 })
        const readSides = () => readItems().map((item) => ({ left: item.style.left, right: item.style.right }))
        expect(readSides().every((side) => side.right === '8px' && side.left === '')).toBe(true)

        document.documentElement.style.direction = 'rtl'
        controller.refresh()

        expect(readSides().length).toBeGreaterThan(0)
        expect(readSides().every((side) => side.left === '8px' && side.right === '')).toBe(true)
    })

    test('막대는 그 헤딩으로 이동했을 때 trackInset 과 minThumbLength 로 정한 스크롤바 썸의 위쪽 끝이 놓이는 자리에 고정된다', () => {
        create(mountScrollableArticle().article, {
            scrollOffset: SCROLL_OFFSET,
            trackInset: SCROLLBAR_TRACK_MARGIN_PX,
            minThumbLength: SCROLLBAR_MIN_THUMB_LENGTH_PX,
        })
        const trackStart = SCROLL_OFFSET + SCROLLBAR_TRACK_MARGIN_PX
        const trackLength = VIEWPORT_HEIGHT_PX - SCROLLBAR_TRACK_MARGIN_PX - trackStart
        const thumbLength = Math.max(SCROLLBAR_MIN_THUMB_LENGTH_PX, Math.round((VIEWPORT_HEIGHT_PX / DOCUMENT_HEIGHT_PX) * trackLength))
        const readThumbTopAt = (scrollY: number) => trackStart + (scrollY / MAX_SCROLL_Y) * (trackLength - thumbLength)
        const tops = readItems().map(readItemTop)

        expect(tops.length).toBe(ARTICLE.length)
        ARTICLE.forEach((heading, index) =>
            expect(tops[index]).toBeCloseTo(readThumbTopAt(heading.documentTop - SCROLL_OFFSET), POSITION_PRECISION_DIGITS),
        )
    })

    test('trackInset 과 minThumbLength 를 생략하면 트랙 양 끝을 8px 띄우고 뷰포트 비율 그대로의 썸으로 계산한다', () => {
        create(mountScrollableArticle([{ text: 'Top', documentTop: SCROLL_OFFSET }, ...ARTICLE]).article, { scrollOffset: SCROLL_OFFSET })
        const trackStart = SCROLL_OFFSET + DEFAULT_TRACK_INSET_PX
        const trackLength = VIEWPORT_HEIGHT_PX - DEFAULT_TRACK_INSET_PX - trackStart
        const thumbLength = Math.round((VIEWPORT_HEIGHT_PX / DOCUMENT_HEIGHT_PX) * trackLength)
        const [topItemTop, titleItemTop] = readItems().map(readItemTop)

        expect(topItemTop).toBe(trackStart)
        expect(titleItemTop).toBeCloseTo(
            trackStart + ((ARTICLE[0].documentTop - SCROLL_OFFSET) / MAX_SCROLL_Y) * (trackLength - thumbLength),
            POSITION_PRECISION_DIGITS,
        )
    })

    test('헤딩 200개짜리 긴 문서에서도 모든 막대와 펼친 라벨이 뷰포트 안 트랙에 놓인다', () => {
        setDocumentHeight(60000)
        create(mountArticle(Array.from({ length: 200 }, (_, index) => ({ text: `Section ${index}`, documentTop: 200 + index * 295 }))).article, {
            scrollOffset: SCROLL_OFFSET,
            buttonHeight: FOLDED_BUTTON_HEIGHT_PX,
        })
        const trackStart = SCROLL_OFFSET + DEFAULT_TRACK_INSET_PX
        const trackEnd = VIEWPORT_HEIGHT_PX - DEFAULT_TRACK_INSET_PX
        const ranges = readIndicatorRanges()

        expect(ranges.length).toBeLessThan(200)
        expect(ranges.reduce((headingCount, range) => headingCount + range.count, 0)).toBe(200)
        expect(
            readItems()
                .map(readItemTop)
                .filter((top) => !(top >= trackStart && top + MARKER_HEIGHT_PX <= trackEnd)),
        ).toEqual([])
        expect(
            readItems()
                .map(readLabelTop)
                .filter((top) => !(top >= trackStart - PLACEMENT_TOLERANCE_PX && top + FOLDED_BUTTON_HEIGHT_PX <= trackEnd + PLACEMENT_TOLERANCE_PX)),
        ).toEqual([])
    })

    test('항목의 인라인 스타일은 고정 위치와 펼친 라벨까지의 이동량뿐이다', () => {
        create(mountScrollableArticle().article, { scrollOffset: SCROLL_OFFSET, inlineEndOffset: 8, buttonHeight: FOLDED_BUTTON_HEIGHT_PX })
        const itemStyles = readItems().map((item) => item.getAttribute('style') ?? '')

        expect(document.querySelector(INDICATOR_SELECTOR)?.getAttribute('style')).toBe('position: fixed; top: 0px; right: 0px;')
        expect(itemStyles.length).toBe(ARTICLE.length)
        expect(itemStyles.filter((style) => !ITEM_STYLE_PATTERN.test(style))).toEqual([])
        readItems().forEach((item) =>
            expect(readLabelTop(item) - readItemTop(item)).toBeCloseTo((MARKER_HEIGHT_PX - FOLDED_BUTTON_HEIGHT_PX) / 2, POSITION_PRECISION_DIGITS),
        )
    })
})

describe('포갠 인디케이터', () => {
    const mountFoldedArticle = () => {
        setDocumentHeight(DOCUMENT_HEIGHT_PX)
        const { article, headings } = mountArticle(FOLDED_ARTICLE)

        return { controller: create(article, { scrollOffset: SCROLL_OFFSET, buttonHeight: FOLDED_BUTTON_HEIGHT_PX }), headings }
    }

    const readUnclampedFoldedTarget = (headingIndex: number) => {
        const heading = FOLDED_ARTICLE[headingIndex]

        if (heading === undefined) {
            throw new Error(`${headingIndex}번 헤딩이 없습니다`)
        }

        return Math.floor(heading.documentTop - SCROLL_OFFSET)
    }

    const readFoldedTarget = (headingIndex: number) => Math.min(readUnclampedFoldedTarget(headingIndex), MAX_SCROLL_Y)

    const findFoldedRange = (isWanted: (range: IndicatorRange) => boolean) => {
        const range = readIndicatorRanges().find((candidate) => candidate.count > 1 && isWanted(candidate))

        if (range === undefined) {
            throw new Error('조건에 맞는 포갠 인디케이터가 없습니다')
        }

        return range
    }

    test('트랙에 다 들어가지 않으면 이웃 헤딩을 포갠 버튼이 문서에서 가장 앞선 헤딩의 라벨을 갖고 data-heading-count 의 합이 헤딩 수다', () => {
        mountFoldedArticle()
        const ranges = readIndicatorRanges()

        expect(ranges.length).toBeLessThan(FOLDED_ARTICLE.length)
        expect(ranges.filter((range) => range.count > 1).length).toBeGreaterThan(0)
        expect(ranges.filter((range) => range.item.hasAttribute(HEADING_COUNT_ATTRIBUTE) === range.count < 2)).toEqual([])
        expect(ranges.map((range) => range.label)).toEqual(ranges.map((range) => FOLDED_ARTICLE[range.start]?.text))
        expect(ranges.at(-1)?.end).toBe(FOLDED_ARTICLE.length)
    })

    test('포갠 버튼을 누르면 문서에서 가장 앞선 헤딩으로 이동하고 그 버튼이 활성이다', async () => {
        mountFoldedArticle()
        const range = findFoldedRange((candidate) => candidate.start > 0 && readFoldedTarget(candidate.end - 1) < MAX_SCROLL_Y)
        const scrolls = recordWindowScrolls()
        range.item.click()
        scrolls.restore()
        await scrollWindowTo(readFoldedTarget(range.start))

        expect(scrolls.readOptions().map((options) => options.top)).toEqual([readFoldedTarget(range.start)])
        expect(readActiveLabels()).toEqual([range.label])
    })

    test('포갠 헤딩 중 대표가 아닌 헤딩이 현재 위치여도 포갠 버튼이 활성이다', async () => {
        mountFoldedArticle()
        const range = findFoldedRange((candidate) => candidate.start > 0 && readFoldedTarget(candidate.end - 1) < MAX_SCROLL_Y)

        await scrollWindowTo(readFoldedTarget(range.end - 1))
        expect(readActiveLabels()).toEqual([range.label])
        expect(document.querySelectorAll('[data-active], [aria-current]').length).toBe(1)

        await scrollWindowTo(readFoldedTarget(range.start) - 1)
        expect(readActiveLabels()).not.toContain(range.label)
    })

    test('닿지 못하는 헤딩이 대표인 포갠 버튼을 누르면 문서 끝에서 마지막 헤딩 대신 그 버튼이 활성이다', async () => {
        mountFoldedArticle()
        const range = findFoldedRange(
            (candidate) => readUnclampedFoldedTarget(candidate.start) > MAX_SCROLL_Y && candidate.end < FOLDED_ARTICLE.length,
        )
        const lastRange = readIndicatorRanges().at(-1)

        if (lastRange === undefined) {
            throw new Error('인디케이터가 없습니다')
        }

        const scrolls = recordWindowScrolls()
        range.item.click()
        scrolls.restore()
        await scrollWindowTo(MAX_SCROLL_Y)
        expect(readActiveLabels()).toEqual([range.label])

        await scrollWindowTo(MAX_SCROLL_Y - 1)
        await scrollWindowTo(MAX_SCROLL_Y)
        expect(readActiveLabels()).toEqual([lastRange.label])
    })

    test('포커스가 있던 포갠 버튼은 다시 그려 포갠 짝이 바뀌어도 그 버튼이 대표하던 헤딩을 품은 새 버튼으로 포커스를 옮긴다', () => {
        const { controller, headings } = mountFoldedArticle()
        const focusedRange = findFoldedRange((candidate) => candidate.start === FOCUSED_FOLD_HEADING_INDEX)
        focusedRange.item.focus()
        expect(document.activeElement).toBe(focusedRange.item)

        placeHeading(headings[FOCUSED_FOLD_HEADING_INDEX - 1], FOLDED_ARTICLE[FOCUSED_FOLD_HEADING_INDEX].documentTop - 1)
        controller.refresh()
        const containingRange = readIndicatorRanges().find(
            (range) => range.start <= FOCUSED_FOLD_HEADING_INDEX && FOCUSED_FOLD_HEADING_INDEX < range.end,
        )

        expect(containingRange?.start).toBeLessThan(FOCUSED_FOLD_HEADING_INDEX)
        expect(document.activeElement).not.toBe(focusedRange.item)
        expect(document.activeElement).toBe(containingRange?.item ?? null)
    })
})

describe('재계산', () => {
    test('컨테이너에 헤딩이 추가되면 다음 프레임에 새 항목으로 다시 그린다', async () => {
        const { article } = mountScrollableArticle()
        create(article)
        const previousItems = Array.from(document.querySelectorAll(ITEM_SELECTOR))
        const added = document.createElement('h2')
        added.textContent = 'Added'
        placeHeading(added, 3200)
        article.append(added)
        await waitForFrame()
        await waitForFrame()

        expect(readIndicatorItems().map((item) => item.label)).toEqual(['Title', 'Install', 'Usage', 'Added'])
        expect(Array.from(document.querySelectorAll(ITEM_SELECTOR)).filter((item) => previousItems.includes(item))).toEqual([])
    })

    test('창 크기가 바뀌면 다음 프레임에 다시 그린다', async () => {
        create(mountScrollableArticle().article)
        const previousItems = Array.from(document.querySelectorAll(ITEM_SELECTOR))
        window.dispatchEvent(new Event('resize'))
        await waitForFrame()
        await waitForFrame()

        expect(document.querySelectorAll(ITEM_SELECTOR).length).toBe(ARTICLE.length)
        expect(Array.from(document.querySelectorAll(ITEM_SELECTOR)).filter((item) => previousItems.includes(item))).toEqual([])
    })

    test('포커스가 있던 항목은 다시 그린 뒤 같은 헤딩의 새 항목으로 옮긴다', () => {
        const controller = create(mountScrollableArticle().article)
        const previousItem = findItem('Install')
        previousItem.focus()
        controller.refresh()

        expect(document.activeElement).not.toBe(previousItem)
        expect(document.activeElement).toBe(findItem('Install'))
    })
})

describe('활성 항목', () => {
    test('기준선을 지난 마지막 헤딩 하나만 data-active 와 aria-current 를 가진다', async () => {
        create(mountScrollableArticle().article, { scrollOffset: SCROLL_OFFSET })
        expect(readActiveLabels()).toEqual([])

        await scrollWindowTo(1200 - SCROLL_OFFSET - 1)
        expect(readActiveLabels()).toEqual(['Title'])
        await scrollWindowTo(1200 - SCROLL_OFFSET)
        expect(readActiveLabels()).toEqual(['Install'])
        expect(document.querySelectorAll('[data-active], [aria-current]').length).toBe(1)
        await scrollWindowTo(0)
        expect(readActiveLabels()).toEqual([])
    })

    test('다시 그려도 활성 항목을 유지한다', async () => {
        const controller = create(mountScrollableArticle().article, { scrollOffset: SCROLL_OFFSET })
        await scrollWindowTo(2000)
        controller.refresh()

        expect(readActiveLabels()).toEqual(['Install'])
    })

    const PINNED_ARTICLE = [
        { text: 'First', documentTop: 500 },
        { text: 'Second', documentTop: 3400 },
        { text: 'Third', documentTop: 3700 },
    ]

    const clickUnreachableSecond = async () => {
        create(mountScrollableArticle(PINNED_ARTICLE).article, { scrollOffset: SCROLL_OFFSET })
        const scrolls = recordWindowScrolls()
        findItem('Second').click()
        scrolls.restore()
        await scrollWindowTo(MAX_SCROLL_Y)
    }

    test('닿지 못하는 항목을 누르면 문서 끝에서 그 항목이 활성이고 끝을 벗어났다 돌아오면 마지막 헤딩이 활성이다', async () => {
        await clickUnreachableSecond()
        expect(readActiveLabels()).toEqual(['Second'])

        await scrollWindowTo(MAX_SCROLL_Y - 1)
        await scrollWindowTo(MAX_SCROLL_Y)

        expect(readActiveLabels()).toEqual(['Third'])
    })

    for (const [inputName, dispatchInput] of [
        ['휠', () => window.dispatchEvent(new WheelEvent('wheel', { deltaY: 40 }))],
        ['터치', () => window.dispatchEvent(new Event('touchstart'))],
        ['PageDown 키', () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown' }))],
    ] as const) {
        test(`${inputName} 입력이 오면 문서 끝 기억을 지운다`, async () => {
            await clickUnreachableSecond()
            dispatchInput()
            await scrollWindowTo(MAX_SCROLL_Y)

            expect(readActiveLabels()).toEqual(['Third'])
        })
    }

    test('스크롤하지 않는 키 입력은 문서 끝 기억을 지우지 않는다', async () => {
        await clickUnreachableSecond()
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }))
        await scrollWindowTo(MAX_SCROLL_Y)

        expect(readActiveLabels()).toEqual(['Second'])
    })
})
