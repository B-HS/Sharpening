import { describe, expect, test } from 'bun:test'
import { collectHeadings, readDocumentTop, readLayoutTop } from '../src/dom/headings'
import { hideHeading, placeHeading, useDomEnvironment } from './support/dom-environment'

useDomEnvironment()

const createContainer = (html: string) => {
    const container = document.createElement('div')
    container.innerHTML = html
    document.body.append(container)

    return container
}

const readCollected = (container: ParentNode, exceptLevels?: Parameters<typeof collectHeadings>[1]) =>
    collectHeadings(container, exceptLevels).map((heading) => ({ tag: heading.element.tagName, level: heading.level, label: heading.label }))

describe('헤딩 수집', () => {
    test('h1 부터 h6 까지 문서 순서로 수준과 함께 모은다', () => {
        const container = createContainer('<h1>Title</h1><p>Content</p><h2>Section</h2><h3>Sub</h3><div><h4>Deep</h4></div><h5>H5</h5><h6>H6</h6>')

        expect(readCollected(container)).toEqual([
            { tag: 'H1', level: 1, label: 'Title' },
            { tag: 'H2', level: 2, label: 'Section' },
            { tag: 'H3', level: 3, label: 'Sub' },
            { tag: 'H4', level: 4, label: 'Deep' },
            { tag: 'H5', level: 5, label: 'H5' },
            { tag: 'H6', level: 6, label: 'H6' },
        ])
    })

    test('헤딩이 없으면 빈 목록이다', () => {
        expect(collectHeadings(createContainer('<p>No headings here</p>'))).toEqual([])
    })

    test('수준과 상관없이 문서 순서를 지킨다', () => {
        expect(readCollected(createContainer('<h6>Sixth</h6><h1>First</h1><h3>Third</h3>')).map((heading) => heading.label)).toEqual([
            'Sixth',
            'First',
            'Third',
        ])
    })

    test('깊이 중첩된 헤딩도 찾는다', () => {
        const container = createContainer('<div><section><article><div><h1>Deep H1</h1></div></article></section></div>')

        expect(readCollected(container)).toEqual([{ tag: 'H1', level: 1, label: 'Deep H1' }])
    })

    test('헤딩 1000개를 모두 모은다', () => {
        const html = Array.from({ length: 1000 }, (_, index) => `<h${(index % 6) + 1}>Heading ${index}</h${(index % 6) + 1}>`).join('')

        expect(collectHeadings(createContainer(html)).length).toBe(1000)
    })

    test('여러 문자 체계와 보조 평면 문자를 라벨에 그대로 둔다', () => {
        expect(readCollected(createContainer('<h1>日本語 제목 العربية 𝔸𝔹</h1>'))[0]?.label).toBe('日本語 제목 العربية 𝔸𝔹')
    })

    test('라벨은 앞뒤 공백과 줄바꿈을 다듬은 헤딩 텍스트다', () => {
        expect(readCollected(createContainer('<h2>\n    Install <a href="#install">#</a>\n  </h2>'))[0]?.label).toBe('Install #')
    })

    test('텍스트가 없거나 공백뿐인 헤딩은 뺀다', () => {
        expect(readCollected(createContainer('<h2></h2><h2>   \n </h2><h2>Kept</h2>')).map((heading) => heading.label)).toEqual(['Kept'])
    })

    test('상자를 그리지 않는 헤딩은 뺀다', () => {
        const container = createContainer('<h1 style="display:none">Hidden</h1><h2>Visible</h2>')
        const hidden = container.querySelector('h1')
        if (!(hidden instanceof HTMLElement)) throw new Error('h1 이 없습니다')
        hideHeading(hidden)

        expect(readCollected(container).map((heading) => heading.label)).toEqual(['Visible'])
    })
})

describe('수준 제외', () => {
    const LEVELS_HTML = '<h1>H1</h1><h2>H2</h2><h3>H3</h3><h4>H4</h4><h5>H5</h5><h6>H6</h6>'

    test('지정한 수준을 뺀다', () => {
        expect(readCollected(createContainer(LEVELS_HTML), [1, 3]).map((heading) => heading.tag)).toEqual(['H2', 'H4', 'H5', 'H6'])
        expect(readCollected(createContainer(LEVELS_HTML), [3]).map((heading) => heading.tag)).toEqual(['H1', 'H2', 'H4', 'H5', 'H6'])
        expect(readCollected(createContainer(LEVELS_HTML), [1, 3, 5]).map((heading) => heading.tag)).toEqual(['H2', 'H4', 'H6'])
    })

    test('빈 제외 목록은 모든 수준을 남긴다', () => {
        expect(collectHeadings(createContainer(LEVELS_HTML), []).length).toBe(6)
    })

    test('모든 수준을 빼면 예외 없이 빈 목록을 돌려준다', () => {
        expect(collectHeadings(createContainer(LEVELS_HTML), [1, 2, 3, 4, 5, 6])).toEqual([])
    })
})

describe('헤딩 위치', () => {
    test('레이아웃 위치는 offsetParent 를 따라 offsetTop 을 더한 값이다', () => {
        const outer = document.createElement('section')
        const heading = document.createElement('h2')
        document.body.append(outer)
        outer.append(heading)
        Object.defineProperty(outer, 'offsetTop', { configurable: true, value: 300 })
        Object.defineProperty(outer, 'offsetParent', { configurable: true, value: null })
        Object.defineProperty(heading, 'offsetTop', { configurable: true, value: 41 })
        Object.defineProperty(heading, 'offsetParent', { configurable: true, value: outer })

        expect(readLayoutTop(heading)).toBe(341)
    })

    test('문서 위치는 현재 스크롤을 더한 소수 위치다', () => {
        const heading = document.createElement('h2')
        document.body.append(heading)
        placeHeading(heading, 1200.75)
        window.scrollTo({ top: 500 })

        expect(readDocumentTop(heading)).toBe(1200.75)
        expect(readLayoutTop(heading)).toBe(1201)
    })
})
