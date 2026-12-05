import { describe, expect, mock, test } from 'bun:test'
import type { TrackGroup } from '../src/core/track-layout'
import type { TocHeading } from '../src/dom/headings'
import { renderGroups, type RenderGroupsOptions } from '../src/dom/render-groups'
import { useDomEnvironment } from './support/dom-environment'

useDomEnvironment()

const LONG_LABEL_LENGTH = 1000

const createHeading = (level: TocHeading['level'], label: string) => {
    const element = document.createElement(`h${level}`)
    element.textContent = label

    return { element, level, label }
}

const render = (groups: readonly TrackGroup[], headings: readonly TocHeading[], options: Partial<RenderGroupsOptions> = {}) =>
    renderGroups(groups, headings, { inlineEndOffset: 8, isRightToLeft: false, onNavigate: () => undefined, ...options })

describe('인디케이터 DOM 계약', () => {
    test('묶음마다 고정 위치 div[data-slot=scrollbar-toc-group] 하나와 헤딩마다 버튼 하나를 만든다', () => {
        const headings = [createHeading(2, 'Install'), createHeading(3, 'Usage'), createHeading(2, 'API')]
        const { groupElements, entries } = render(
            [
                { top: 52, itemIndexes: [0, 1] },
                { top: 300.5, itemIndexes: [2] },
            ],
            headings,
        )

        expect(
            groupElements.map((group) => ({ slot: group.getAttribute('data-slot'), hasItemAttribute: group.hasAttribute('data-bscroll-toc') })),
        ).toEqual([
            { slot: 'scrollbar-toc-group', hasItemAttribute: false },
            { slot: 'scrollbar-toc-group', hasItemAttribute: false },
        ])
        expect(groupElements.map((group) => Array.from(group.children).map((item) => item.textContent))).toEqual([['Install', 'Usage'], ['API']])
        expect(entries.map((entry) => entry.heading)).toEqual(headings)
    })

    test('항목은 type=button 이고 data-bscroll-toc 와 data-heading-level 을 가진다', () => {
        const { entries } = render([{ top: 52, itemIndexes: [0, 1] }], [createHeading(1, 'Title'), createHeading(6, 'Note')])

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

    test('묶음은 세로로 4px 간격을 두고 쌓이며 지정한 top 에 고정된다', () => {
        const [group] = render([{ top: 300.5, itemIndexes: [0] }], [createHeading(2, 'API')]).groupElements

        expect({
            position: group?.style.position,
            top: group?.style.top,
            display: group?.style.display,
            flexDirection: group?.style.flexDirection,
            alignItems: group?.style.alignItems,
            gap: group?.style.gap,
        }).toEqual({ position: 'fixed', top: '300.5px', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' })
    })

    test('왼쪽에서 오른쪽으로 쓰는 문서에서는 오른쪽 끝에서 inlineEndOffset 만큼 띄운다', () => {
        const [group] = render([{ top: 52, itemIndexes: [0] }], [createHeading(2, 'A')], { inlineEndOffset: 20 }).groupElements
        const [negative] = render([{ top: 52, itemIndexes: [0] }], [createHeading(2, 'A')], { inlineEndOffset: -20 }).groupElements

        expect({ right: group?.style.right, left: group?.style.left }).toEqual({ right: '20px', left: '' })
        expect(negative?.style.right).toBe('-20px')
    })

    test('오른쪽에서 왼쪽으로 쓰는 문서에서는 왼쪽 끝에서 띄운다', () => {
        const [group] = render([{ top: 52, itemIndexes: [0] }], [createHeading(2, 'A')], { inlineEndOffset: 8, isRightToLeft: true }).groupElements

        expect({ right: group?.style.right, left: group?.style.left }).toEqual({ right: '', left: '8px' })
    })

    test('라벨은 HTML 로 해석하지 않은 텍스트이고 길이를 자르지 않는다', () => {
        const longLabel = 'A'.repeat(LONG_LABEL_LENGTH)
        const { entries } = render(
            [{ top: 52, itemIndexes: [0, 1] }],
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
        const { entries } = render([{ top: 52, itemIndexes: [0, 1] }], headings, { onNavigate })

        entries[1]?.button.click()
        entries[1]?.button.click()
        entries[0]?.button.click()

        expect(onNavigate.mock.calls.map(([heading]) => heading)).toEqual([headings[1]?.element, headings[1]?.element, headings[0]?.element])
    })

    test('묶음이 없으면 요소와 항목을 만들지 않는다', () => {
        expect(render([], [createHeading(2, 'A')])).toEqual({ groupElements: [], entries: [] })
    })
})
