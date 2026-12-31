import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { useDomEnvironment } from './support/rendered-labels'

const HREF = '/documents'
const LABEL = '문서'
const LABEL_MARKUP = `<span class="leading-normal truncate transition-[text-overflow] duration-180 ease-[step-end] transition-discrete">${LABEL}</span>`
const FADE_CLASS = 'transition-[opacity,visibility] duration-180 ease-standard'
const TEXT_TRAILING_CLASS = 'ms-auto flex shrink-0 items-center font-mono text-2xs tabular-nums'
const NODE_TRAILING_CLASS = `ms-auto flex shrink-0 items-center ${FADE_CLASS}`
const EMPTY_TRAILINGS = [undefined, null, false, true, ''] as const
const HIDDEN_TRAILING_PATTERN = /<span class="[^"]*\binvisible opacity-0">[^<]*<\/span><\/a>$/

const loadComponents = async () => {
    const { Badge } = await import('../components/badge')
    const { SidebarNavItem } = await import('../components/sidebar')

    return { Badge, SidebarNavItem }
}

const readAttribute = (markup: string, name: string) => markup.match(new RegExp(` ${name}="([^"]*)"`))?.[1]

const readContent = (markup: string) => markup.replace(/^<a [^>]*>/, '').replace(/<\/a>$/, '')

useDomEnvironment()

describe('SidebarNavItem trailing', () => {
    test('넘기지 않거나 그릴 것이 없으면 라벨만 그린다', async () => {
        const { SidebarNavItem } = await loadComponents()
        const contents = EMPTY_TRAILINGS.map((trailing) =>
            readContent(
                renderToStaticMarkup(
                    <SidebarNavItem href={HREF} trailing={trailing}>
                        {LABEL}
                    </SidebarNavItem>,
                ),
            ),
        )

        expect(contents).toEqual(EMPTY_TRAILINGS.map(() => LABEL_MARKUP))
    })

    test('숫자와 문자열은 라벨 뒤에 고정폭 글자로 그린다', async () => {
        const { SidebarNavItem } = await loadComponents()
        const contents = [12, '1.2k'].map((trailing) =>
            readContent(
                renderToStaticMarkup(
                    <SidebarNavItem href={HREF} trailing={trailing}>
                        {LABEL}
                    </SidebarNavItem>,
                ),
            ),
        )

        expect(contents).toEqual([
            `${LABEL_MARKUP}<span class="${TEXT_TRAILING_CLASS} ${FADE_CLASS}">12</span>`,
            `${LABEL_MARKUP}<span class="${TEXT_TRAILING_CLASS} ${FADE_CLASS}">1.2k</span>`,
        ])
    })

    test('0 도 그리고 흐리게 보인다', async () => {
        const { SidebarNavItem } = await loadComponents()
        const markup = renderToStaticMarkup(
            <SidebarNavItem href={HREF} trailing={0}>
                {LABEL}
            </SidebarNavItem>,
        )

        expect(readContent(markup)).toBe(`${LABEL_MARKUP}<span class="${TEXT_TRAILING_CLASS} text-muted-foreground ${FADE_CLASS}">0</span>`)
    })

    test('요소로 넘긴 값에는 글꼴을 더하지 않는다', async () => {
        const { Badge, SidebarNavItem } = await loadComponents()
        const badge = <Badge variant='signal'>새 글</Badge>
        const markup = renderToStaticMarkup(
            <SidebarNavItem href={HREF} trailing={badge}>
                {LABEL}
            </SidebarNavItem>,
        )

        expect(readContent(markup)).toBe(`${LABEL_MARKUP}<span class="${NODE_TRAILING_CLASS}">${renderToStaticMarkup(badge)}</span>`)
    })

    test('asChild 이면 넘긴 요소 안에 아이콘, 라벨, 값 순서로 들어간다', async () => {
        const { SidebarNavItem } = await loadComponents()
        const markup = renderToStaticMarkup(
            <SidebarNavItem asChild icon={<svg />} trailing={3}>
                <a href={HREF}>{LABEL}</a>
            </SidebarNavItem>,
        )

        expect(markup.match(/<a /g)).toHaveLength(1)
        expect(readAttribute(markup, 'href')).toBe(HREF)
        expect(readAttribute(markup, 'data-slot')).toBe('sidebar-nav-item')
        expect(readContent(markup)).toEndWith(`<svg></svg></span>${LABEL_MARKUP}<span class="${TEXT_TRAILING_CLASS} ${FADE_CLASS}">3</span>`)
    })

    test('펼친 항목에는 이름을 따로 붙이지 않는다', async () => {
        const { SidebarNavItem } = await loadComponents()
        const markup = renderToStaticMarkup(
            <SidebarNavItem href={HREF} trailing={3}>
                {LABEL}
            </SidebarNavItem>,
        )

        expect(readAttribute(markup, 'aria-label')).toBeUndefined()
        expect(readAttribute(markup, 'title')).toBeUndefined()
    })

    test('접으면 가리고 숫자와 문자열은 이름과 title 에 합친다', async () => {
        const { SidebarNavItem } = await loadComponents()
        const markups = [0, 3, '1.2k'].flatMap((trailing) => [
            renderToStaticMarkup(
                <SidebarNavItem href={HREF} isCollapsed trailing={trailing}>
                    {LABEL}
                </SidebarNavItem>,
            ),
            renderToStaticMarkup(
                <SidebarNavItem asChild isCollapsed trailing={trailing}>
                    <a href={HREF}>{LABEL}</a>
                </SidebarNavItem>,
            ),
        ])
        const names = ['문서, 0', '문서, 0', '문서, 3', '문서, 3', '문서, 1.2k', '문서, 1.2k']

        expect(markups.filter((markup) => !HIDDEN_TRAILING_PATTERN.test(markup))).toEqual([])
        expect(markups.map((markup) => readAttribute(markup, 'aria-label'))).toEqual(names)
        expect(markups.map((markup) => readAttribute(markup, 'title'))).toEqual(names)
    })

    test('접었을 때 합칠 글자가 없으면 이름은 라벨 그대로다', async () => {
        const { Badge, SidebarNavItem } = await loadComponents()
        const markups = [undefined, '', <Badge key='badge'>새 글</Badge>].map((trailing) =>
            renderToStaticMarkup(
                <SidebarNavItem href={HREF} isCollapsed trailing={trailing}>
                    {LABEL}
                </SidebarNavItem>,
            ),
        )

        expect(markups.map((markup) => readAttribute(markup, 'aria-label'))).toEqual([LABEL, LABEL, LABEL])
        expect(markups.map((markup) => readAttribute(markup, 'title'))).toEqual([LABEL, LABEL, LABEL])
    })

    test('접었을 때 넘긴 이름이 합친 이름보다 강하다', async () => {
        const { SidebarNavItem } = await loadComponents()
        const markup = renderToStaticMarkup(
            <SidebarNavItem href={HREF} isCollapsed trailing={3} aria-label='새 문서 3개' title=''>
                {LABEL}
            </SidebarNavItem>,
        )

        expect(readAttribute(markup, 'aria-label')).toBe('새 문서 3개')
        expect(readAttribute(markup, 'title')).toBe('')
    })
})

describe('SidebarNavItem 접기', () => {
    const renderClasses = async (isCollapsed: boolean) => {
        const { SidebarNavItem } = await loadComponents()

        return readAttribute(
            renderToStaticMarkup(
                <SidebarNavItem href={HREF} icon={<svg />} isCollapsed={isCollapsed}>
                    {LABEL}
                </SidebarNavItem>,
            ),
            'class',
        )
    }

    test('아이콘이 제자리에 남도록 펼친 항목과 접힌 항목의 여백과 정렬이 같다', async () => {
        const collapsedClasses = await renderClasses(true)

        expect(collapsedClasses).toBe(await renderClasses(false))
        expect(collapsedClasses?.split(' ')).toContain('px-4')
    })

    test('접어도 라벨을 지우지 않아 줄어드는 폭에 잘린다', async () => {
        const { SidebarNavItem } = await loadComponents()
        const markup = renderToStaticMarkup(
            <SidebarNavItem href={HREF} icon={<svg />} isCollapsed>
                {LABEL}
            </SidebarNavItem>,
        )

        expect(readContent(markup)).toEndWith(`<span class="leading-normal overflow-hidden text-clip whitespace-nowrap">${LABEL}</span>`)
    })
})
