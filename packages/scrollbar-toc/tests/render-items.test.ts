import { describe, expect, mock, test } from 'bun:test'
import type { TrackItem } from '../src/core/track-layout'
import type { TocHeading } from '../src/dom/headings'
import { renderItems, type RenderItemsOptions } from '../src/dom/render-items'
import { useDomEnvironment } from './support/dom-environment'

useDomEnvironment()

const LONG_LABEL_LENGTH = 1000
const LABEL_OFFSET_PROPERTY = '--scrollbar-toc-label-offset'
const UNFOLDED_INDICATOR_HTML =
    '<div data-slot="scrollbar-toc" style="position: fixed; top: 0px; right: 0px;">' +
    '<button type="button" data-bscroll-toc="true" data-heading-level="1" style="position: fixed; top: 57.5px; right: 8px; --scrollbar-toc-label-offset: -10px;">Title</button>' +
    '<button type="button" data-bscroll-toc="true" data-heading-level="2" style="position: fixed; top: 260.5px; right: 8px; --scrollbar-toc-label-offset: -20px;">Install</button>' +
    '<button type="button" data-bscroll-toc="true" data-heading-level="3" style="position: fixed; top: 266.5px; right: 8px; --scrollbar-toc-label-offset: 0px;">Usage</button>' +
    '</div>'

const createHeading = (level: TocHeading['level'], label: string) => {
    const element = document.createElement(`h${level}`)
    element.textContent = label

    return { element, level, label }
}

const createItem = (headingIndexes: readonly number[], markerTop: number, labelTop = markerTop - 10) => ({ headingIndexes, markerTop, labelTop })

const render = (items: readonly TrackItem[], headings: readonly TocHeading[], options: Partial<RenderItemsOptions> = {}) =>
    renderItems(items, headings, { inlineEndOffset: 8, isRightToLeft: false, onNavigate: () => undefined, ...options })

const readButtons = (indicatorElement: HTMLElement | null) =>
    Array.from(indicatorElement?.children ?? []).flatMap((item) => (item instanceof HTMLButtonElement ? [item] : []))

describe('인디케이터 DOM 계약', () => {
    test('고정 위치 div[data-slot=scrollbar-toc] 하나에 트랙 항목마다 버튼 하나를 트랙 순서로 담는다', () => {
        const headings = [createHeading(2, 'Install'), createHeading(3, 'Usage'), createHeading(2, 'API')]
        const { indicatorElement, entries } = render([createItem([0], 52), createItem([1], 58), createItem([2], 300.5)], headings)

        expect({
            tag: indicatorElement?.tagName,
            slot: indicatorElement?.getAttribute('data-slot'),
            hasItemAttribute: indicatorElement?.hasAttribute('data-bscroll-toc'),
            position: indicatorElement?.style.position,
        }).toEqual({ tag: 'DIV', slot: 'scrollbar-toc', hasItemAttribute: false, position: 'fixed' })
        expect(readButtons(indicatorElement).map((item) => item.textContent)).toEqual(['Install', 'Usage', 'API'])
        expect(entries.map((entry) => entry.heading)).toEqual(headings)
    })

    test('항목은 type=button 이고 data-bscroll-toc 와 data-heading-level 을 가진다', () => {
        const { entries } = render([createItem([0], 52), createItem([1], 58)], [createHeading(1, 'Title'), createHeading(6, 'Note')])

        expect(
            entries.map(({ button }) => ({
                tag: button.tagName,
                type: button.getAttribute('type'),
                item: button.getAttribute('data-bscroll-toc'),
                level: button.getAttribute('data-heading-level'),
            })),
        ).toEqual([
            { tag: 'BUTTON', type: 'button', item: 'true', level: '1' },
            { tag: 'BUTTON', type: 'button', item: 'true', level: '6' },
        ])
    })

    test('항목은 접힌 막대의 top 에 고정되고 펼친 라벨까지의 거리를 --scrollbar-toc-label-offset 으로 가진다', () => {
        const { entries } = render([createItem([0], 300.5, 290.5), createItem([1], 306.5, 316.5)], [createHeading(2, 'API'), createHeading(2, 'FAQ')])

        expect(
            entries.map(({ button }) => ({
                position: button.style.position,
                top: button.style.top,
                labelOffset: button.style.getPropertyValue(LABEL_OFFSET_PROPERTY),
            })),
        ).toEqual([
            { position: 'fixed', top: '300.5px', labelOffset: '-10px' },
            { position: 'fixed', top: '306.5px', labelOffset: '10px' },
        ])
    })

    test('왼쪽에서 오른쪽으로 쓰는 문서에서는 오른쪽 끝에서 inlineEndOffset 만큼 띄운다', () => {
        const [button] = render([createItem([0], 52)], [createHeading(2, 'A')], { inlineEndOffset: 20 }).entries.map((entry) => entry.button)
        const [negative] = render([createItem([0], 52)], [createHeading(2, 'A')], { inlineEndOffset: -20 }).entries.map((entry) => entry.button)

        expect({ right: button?.style.right, left: button?.style.left }).toEqual({ right: '20px', left: '' })
        expect(negative?.style.right).toBe('-20px')
    })

    test('오른쪽에서 왼쪽으로 쓰는 문서에서는 왼쪽 끝에서 띄운다', () => {
        const { indicatorElement, entries } = render([createItem([0], 52)], [createHeading(2, 'A')], { inlineEndOffset: 8, isRightToLeft: true })

        expect({ right: entries[0]?.button.style.right, left: entries[0]?.button.style.left }).toEqual({ right: '', left: '8px' })
        expect({ right: indicatorElement?.style.right, left: indicatorElement?.style.left }).toEqual({ right: '', left: '0px' })
    })

    test('라벨은 HTML 로 해석하지 않은 텍스트이고 길이를 자르지 않는다', () => {
        const longLabel = 'A'.repeat(LONG_LABEL_LENGTH)
        const { entries } = render(
            [createItem([0], 52), createItem([1], 58)],
            [createHeading(2, '<script>alert("xss")</script>'), createHeading(2, longLabel)],
        )

        expect(entries.map(({ button }) => ({ text: button.textContent, childElementCount: button.childElementCount }))).toEqual([
            { text: '<script>alert("xss")</script>', childElementCount: 0 },
            { text: longLabel, childElementCount: 0 },
        ])
    })

    test('항목을 누를 때마다 그 헤딩 요소로 onNavigate 를 부른다', () => {
        const onNavigate = mock((_heading: HTMLElement) => undefined)
        const headings = [createHeading(2, 'A'), createHeading(2, 'B')]
        const { entries } = render([createItem([0], 52), createItem([1], 58)], headings, { onNavigate })

        entries[1]?.button.click()
        entries[1]?.button.click()
        entries[0]?.button.click()

        expect(onNavigate.mock.calls.map(([heading]) => heading)).toEqual([headings[1]?.element, headings[1]?.element, headings[0]?.element])
    })

    test('항목이 없으면 요소와 항목을 만들지 않는다', () => {
        expect(render([], [createHeading(2, 'A')])).toEqual({ indicatorElement: null, entries: [] })
    })

    test('포개지 않은 항목의 마크업은 루트 하나와 위치 · 이동량을 가진 버튼들이다', () => {
        const { indicatorElement } = render(
            [createItem([0], 57.5), createItem([1], 260.5, 240.5), createItem([2], 266.5, 266.5)],
            [createHeading(1, 'Title'), createHeading(2, 'Install'), createHeading(3, 'Usage')],
        )

        expect(indicatorElement?.outerHTML).toBe(UNFOLDED_INDICATOR_HTML)
    })
})

describe('포갠 인디케이터', () => {
    const createFoldedHeadings = () => [createHeading(2, 'Install'), createHeading(3, 'Usage'), createHeading(2, 'API'), createHeading(2, 'FAQ')]

    test('포갠 항목은 버튼 하나이고 문서에서 가장 앞선 헤딩의 라벨 · 수준과 포갠 헤딩 수 data-heading-count 를 가진다', () => {
        const { indicatorElement } = render([createItem([0, 1, 2], 52), createItem([3], 300)], createFoldedHeadings())

        expect(
            readButtons(indicatorElement).map((item) => ({
                label: item.textContent,
                level: item.getAttribute('data-heading-level'),
                headingCount: item.getAttribute('data-heading-count'),
            })),
        ).toEqual([
            { label: 'Install', level: '2', headingCount: '3' },
            { label: 'FAQ', level: '2', headingCount: null },
        ])
    })

    test('포갠 항목의 대표는 트랙 순서가 아니라 문서 순서로 가장 앞선 헤딩이다', () => {
        const { indicatorElement } = render([createItem([1, 3], 52)], createFoldedHeadings())

        expect(indicatorElement?.textContent).toBe('Usage')
    })

    test('포갠 헤딩마다 같은 버튼을 가리키는 항목을 문서 순서로 돌려준다', () => {
        const { indicatorElement, entries } = render([createItem([0, 2], 52), createItem([1], 300), createItem([3], 306)], createFoldedHeadings())
        const buttons = readButtons(indicatorElement)

        expect(entries.map((entry) => ({ label: entry.heading.label, buttonIndex: buttons.indexOf(entry.button) }))).toEqual([
            { label: 'Install', buttonIndex: 0 },
            { label: 'Usage', buttonIndex: 1 },
            { label: 'API', buttonIndex: 0 },
            { label: 'FAQ', buttonIndex: 2 },
        ])
    })

    test('포갠 버튼을 누르면 문서에서 가장 앞선 헤딩으로 onNavigate 를 부른다', () => {
        const onNavigate = mock((_heading: HTMLElement) => undefined)
        const headings = createFoldedHeadings()
        const [button] = readButtons(render([createItem([1, 2, 3], 52)], headings, { onNavigate }).indicatorElement)

        button?.click()

        expect(onNavigate.mock.calls.map(([heading]) => heading)).toEqual([headings[1]?.element])
    })
})
