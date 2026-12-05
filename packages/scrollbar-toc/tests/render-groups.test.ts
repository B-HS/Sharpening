import { describe, expect, mock, test } from 'bun:test'
import type { TrackGroup } from '../src/core/track-layout'
import type { TocHeading } from '../src/dom/headings'
import { renderGroups, type RenderGroupsOptions } from '../src/dom/render-groups'
import { useDomEnvironment } from './support/dom-environment'

useDomEnvironment()

const LONG_LABEL_LENGTH = 1000
const UNFOLDED_TITLE_GROUP_HTML =
    '<div data-slot="scrollbar-toc-group" style="position: fixed; top: 57.6px; right: 8px; display: flex; flex-direction: column; align-items: flex-end; gap: 4px;"><button type="button" data-bscroll-toc="true" data-heading-level="1">Title</button></div>'
const UNFOLDED_INSTALL_USAGE_GROUP_HTML =
    '<div data-slot="scrollbar-toc-group" style="position: fixed; top: 260.1px; right: 8px; display: flex; flex-direction: column; align-items: flex-end; gap: 4px;"><button type="button" data-bscroll-toc="true" data-heading-level="2">Install</button><button type="button" data-bscroll-toc="true" data-heading-level="3">Usage</button></div>'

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
                { top: 52, items: [[0], [1]] },
                { top: 300.5, items: [[2]] },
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
        const { entries } = render([{ top: 52, items: [[0], [1]] }], [createHeading(1, 'Title'), createHeading(6, 'Note')])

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
        const [group] = render([{ top: 300.5, items: [[0]] }], [createHeading(2, 'API')]).groupElements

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
        const [group] = render([{ top: 52, items: [[0]] }], [createHeading(2, 'A')], { inlineEndOffset: 20 }).groupElements
        const [negative] = render([{ top: 52, items: [[0]] }], [createHeading(2, 'A')], { inlineEndOffset: -20 }).groupElements

        expect({ right: group?.style.right, left: group?.style.left }).toEqual({ right: '20px', left: '' })
        expect(negative?.style.right).toBe('-20px')
    })

    test('오른쪽에서 왼쪽으로 쓰는 문서에서는 왼쪽 끝에서 띄운다', () => {
        const [group] = render([{ top: 52, items: [[0]] }], [createHeading(2, 'A')], { inlineEndOffset: 8, isRightToLeft: true }).groupElements

        expect({ right: group?.style.right, left: group?.style.left }).toEqual({ right: '', left: '8px' })
    })

    test('라벨은 HTML 로 해석하지 않은 텍스트이고 길이를 자르지 않는다', () => {
        const longLabel = 'A'.repeat(LONG_LABEL_LENGTH)
        const { entries } = render([{ top: 52, items: [[0], [1]] }], [createHeading(2, '<script>alert("xss")</script>'), createHeading(2, longLabel)])

        expect(entries.map(({ button }) => ({ text: button.textContent, childElementCount: button.childElementCount }))).toEqual([
            { text: '<script>alert("xss")</script>', childElementCount: 0 },
            { text: longLabel, childElementCount: 0 },
        ])
    })

    test('항목을 누를 때마다 그 헤딩 요소로 onNavigate 를 부른다', () => {
        const onNavigate = mock((_heading: HTMLElement) => undefined)
        const headings = [createHeading(2, 'A'), createHeading(2, 'B')]
        const { entries } = render([{ top: 52, items: [[0], [1]] }], headings, { onNavigate })

        entries[1]?.button.click()
        entries[1]?.button.click()
        entries[0]?.button.click()

        expect(onNavigate.mock.calls.map(([heading]) => heading)).toEqual([headings[1]?.element, headings[1]?.element, headings[0]?.element])
    })

    test('묶음이 없으면 요소와 항목을 만들지 않는다', () => {
        expect(render([], [createHeading(2, 'A')])).toEqual({ groupElements: [], entries: [] })
    })

    test('포개지 않은 항목의 DOM 은 포개기 도입 전과 같은 마크업이다', () => {
        const { groupElements } = render(
            [
                { top: 57.6, items: [[0]] },
                { top: 260.1, items: [[1], [2]] },
            ],
            [createHeading(1, 'Title'), createHeading(2, 'Install'), createHeading(3, 'Usage')],
        )

        expect(groupElements.map((group) => group.outerHTML)).toEqual([UNFOLDED_TITLE_GROUP_HTML, UNFOLDED_INSTALL_USAGE_GROUP_HTML])
    })
})

describe('포갠 인디케이터', () => {
    const createFoldedHeadings = () => [createHeading(2, 'Install'), createHeading(3, 'Usage'), createHeading(2, 'API'), createHeading(2, 'FAQ')]

    test('포갠 항목은 버튼 하나이고 문서에서 가장 앞선 헤딩의 라벨 · 수준과 포갠 헤딩 수 data-heading-count 를 가진다', () => {
        const { groupElements } = render(
            [
                { top: 52, items: [[0, 1, 2]] },
                { top: 300, items: [[3]] },
            ],
            createFoldedHeadings(),
        )

        expect(
            groupElements.map((group) =>
                Array.from(group.children).map((item) => ({
                    label: item.textContent,
                    level: item.getAttribute('data-heading-level'),
                    headingCount: item.getAttribute('data-heading-count'),
                })),
            ),
        ).toEqual([[{ label: 'Install', level: '2', headingCount: '3' }], [{ label: 'FAQ', level: '2', headingCount: null }]])
    })

    test('포갠 항목의 대표는 트랙 순서가 아니라 문서 순서로 가장 앞선 헤딩이다', () => {
        const { groupElements } = render([{ top: 52, items: [[1, 3]] }], createFoldedHeadings())

        expect(groupElements[0]?.textContent).toBe('Usage')
    })

    test('포갠 헤딩마다 같은 버튼을 가리키는 항목을 문서 순서로 돌려준다', () => {
        const { groupElements, entries } = render(
            [
                { top: 52, items: [[0, 2]] },
                { top: 300, items: [[1], [3]] },
            ],
            createFoldedHeadings(),
        )
        const buttons = groupElements.flatMap((group) => Array.from(group.children))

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
        const { groupElements } = render([{ top: 52, items: [[1, 2, 3]] }], headings, { onNavigate })
        const [button] = Array.from(groupElements[0]?.children ?? [])

        if (!(button instanceof HTMLButtonElement)) {
            throw new Error('포갠 버튼이 없습니다')
        }

        button.click()

        expect(onNavigate.mock.calls.map(([heading]) => heading)).toEqual([headings[1]?.element])
    })
})
