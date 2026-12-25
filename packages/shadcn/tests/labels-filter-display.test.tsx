import { describe, expect, test } from 'bun:test'
import type { FC, ReactNode } from 'react'
import { formatLabel, type SharpeningLabelOverrides } from '../lib/labels'
import { ENGLISH_LABELS } from './support/english-labels'
import { findHangulLabels, readRenderedLabels, useDomEnvironment } from './support/rendered-labels'
import { withEnglishLabels } from './support/with-english-labels'

type LabelCase = {
    name: string
    createScene: (labels?: SharpeningLabelOverrides) => Promise<ReactNode>
    clickSelectors?: readonly string[]
    defaults: readonly string[]
    english: readonly string[]
}

const NAME = 'Ada'
const TAG_QUERY = 'rust'
const TAGS = [
    { id: 'react', label: 'react' },
    { id: 'bun', label: 'bun' },
] as const
const TAG_IDS = TAGS.map((tag) => tag.id)
const TAG_TRIGGER_SELECTOR = '[data-slot="article-filter"] [role="combobox"]'
const TAG_SEARCH_SELECTOR = '[data-slot="popover-content"] input'
const TAG_QUERY_SELECTOR = '[data-slot="tag-query"]'
const COMBOBOX_SELECTOR = '[data-slot="combobox"]'

const ignoreValue = () => undefined

const handleTypeTagQuery = () => {
    const input = document.querySelector<HTMLInputElement>(TAG_SEARCH_SELECTOR)

    if (!input) {
        throw new Error(`입력할 요소 없음: ${TAG_SEARCH_SELECTOR}`)
    }

    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, TAG_QUERY)
    input.dispatchEvent(new Event('input', { bubbles: true }))
}

const TagQueryButton: FC = () => <button type='button' data-slot='tag-query' onClick={handleTypeTagQuery} />

const CLIENT_CASES: readonly LabelCase[] = [
    {
        name: 'ArticleFilter',
        createScene: async (labels) => {
            const { ArticleFilter } = await import('../components/article-filter')

            return (
                <>
                    <ArticleFilter categories={[]} tags={TAGS} selectedTagIds={TAG_IDS} onCreateTag={ignoreValue} labels={labels?.articleFilter} />
                    <TagQueryButton />
                </>
            )
        },
        clickSelectors: [TAG_TRIGGER_SELECTOR, TAG_QUERY_SELECTOR],
        defaults: [
            '태그 필터',
            '카테고리 필터',
            '전체',
            '태그 (2)',
            '태그 검색 또는 추가...',
            '태그 검색',
            '"rust" 태그 추가',
            '일치하는 태그가 없습니다.',
            '제목·태그 검색...',
            '게시글 검색',
            '검색',
            'ACTIVE TAGS',
            'react 태그 제거',
            'bun 태그 제거',
        ],
        english: [
            ENGLISH_LABELS.articleFilter.tagFilterLabel,
            ENGLISH_LABELS.articleFilter.categoryFilter,
            ENGLISH_LABELS.articleFilter.allCategories,
            formatLabel(ENGLISH_LABELS.articleFilter.selectedTags, { count: TAGS.length }),
            ENGLISH_LABELS.articleFilter.tagSearchPlaceholder,
            ENGLISH_LABELS.articleFilter.tagSearch,
            formatLabel(ENGLISH_LABELS.articleFilter.createTag, { tag: TAG_QUERY }),
            ENGLISH_LABELS.articleFilter.emptyTagMessage,
            ENGLISH_LABELS.articleFilter.keywordPlaceholder,
            ENGLISH_LABELS.articleFilter.keyword,
            ENGLISH_LABELS.articleFilter.search,
            ENGLISH_LABELS.articleFilter.activeTags,
            ...TAGS.map(({ label }) => formatLabel(ENGLISH_LABELS.articleFilter.removeTag, { tag: label })),
        ],
    },
    {
        name: 'Attachment',
        createScene: async (labels) => {
            const { Attachment } = await import('../components/attachment')

            return <Attachment name='notes.txt' onRemove={ignoreValue} labels={labels?.attachment} />
        },
        defaults: ['notes.txt 제거'],
        english: [formatLabel(ENGLISH_LABELS.attachment.remove, { name: 'notes.txt' })],
    },
    {
        name: 'Combobox',
        createScene: async (labels) => {
            const { Combobox } = await import('../components/combobox')

            return <Combobox options={[]} value='' onChange={ignoreValue} labels={labels?.combobox} />
        },
        clickSelectors: [COMBOBOX_SELECTOR],
        defaults: ['항목 선택', '검색...', '일치하는 항목이 없습니다.'],
        english: Object.values(ENGLISH_LABELS.combobox),
    },
    {
        name: 'Command',
        createScene: async (labels) => {
            const { Command } = await import('../components/command')

            return <Command items={[]} labels={labels?.command} />
        },
        defaults: ['명령어 또는 화면 검색...', '명령 목록', '검색 결과가 없습니다.', 'ESC'],
        english: [...Object.values(ENGLISH_LABELS.command), 'ESC'],
    },
    {
        name: 'MessageScroller',
        createScene: async (labels) => {
            const { MessageScroller } = await import('../components/message-scroller')

            return <MessageScroller labels={labels?.messageScroller}>Hello</MessageScroller>
        },
        defaults: ['최신 메시지로 이동'],
        english: Object.values(ENGLISH_LABELS.messageScroller),
    },
    {
        name: 'ResizableSplit',
        createScene: async (labels) => {
            const { ResizableSplit } = await import('../components/resizable')

            return <ResizableSplit left='Left' right='Right' labels={labels?.resizable} />
        },
        defaults: ['패널 크기 조절'],
        english: Object.values(ENGLISH_LABELS.resizable),
    },
]

const EXISTING_PROP_CASES: readonly LabelCase[] = [
    {
        name: 'DataTable',
        createScene: async () => {
            const { DataTable } = await import('../components/data-table')

            return <DataTable columns={[{ key: 'id', header: 'ID' }]} data={[]} />
        },
        defaults: ['표시할 데이터가 없습니다.'],
        english: Object.values(ENGLISH_LABELS.dataTable),
    },
    {
        name: 'InputOtp',
        createScene: async () => {
            const { InputOtp } = await import('../components/input-otp')

            return <InputOtp length={2} value='' onChange={ignoreValue} />
        },
        defaults: ['인증 코드', '인증 코드 1', '인증 코드 2'],
        english: [ENGLISH_LABELS.inputOtp.ariaLabel, `${ENGLISH_LABELS.inputOtp.ariaLabel} 1`, `${ENGLISH_LABELS.inputOtp.ariaLabel} 2`],
    },
]

const SERVER_CASES: readonly LabelCase[] = [
    {
        name: 'PostCard',
        createScene: async (labels) => {
            const { PostCard } = await import('../components/post-card')

            return <PostCard title='Release' href='/release' category='News' updatedAt='2026-12-25' isNotice isHidden labels={labels?.postCard} />
        },
        defaults: ['NOTICE', '[숨김] Release'],
        english: [ENGLISH_LABELS.postCard.notice, formatLabel(ENGLISH_LABELS.postCard.hiddenTitle, { title: 'Release' })],
    },
    {
        name: 'Trace',
        createScene: async (labels) => {
            const { Trace } = await import('../components/trace')

            return (
                <Trace
                    spans={[{ id: 'root', name: 'GET /', service: 'web', startMs: 0, durationMs: 120, status: 'ok' }]}
                    totalDurationMs={480}
                    labels={labels?.trace}
                />
            )
        },
        defaults: ['Span', 'Timeline ', 'Duration'],
        english: [ENGLISH_LABELS.trace.span, `${ENGLISH_LABELS.trace.timeline} `, ENGLISH_LABELS.trace.duration],
    },
    {
        name: 'UserCard',
        createScene: async (labels) => {
            const { UserCard } = await import('../components/user-card')
            const { TooltipProvider } = await import('../components/tooltip')

            return (
                <TooltipProvider>
                    <UserCard name={NAME} links={[{ id: 'home', label: 'Home', href: 'https://example.com' }]} labels={labels?.userCard} />
                </TooltipProvider>
            )
        },
        defaults: ['Ada 링크'],
        english: [formatLabel(ENGLISH_LABELS.userCard.links, { name: NAME })],
    },
]

const expectEnglishOnly = ({ labels, hasLeakedLabels }: Awaited<ReturnType<typeof readRenderedLabels>>, english: readonly string[]) => {
    expect(labels).toEqual(expect.arrayContaining([...english]))
    expect(findHangulLabels(labels)).toEqual([])
    expect(hasLeakedLabels).toBe(false)
}

useDomEnvironment()

describe('거르기와 표시 컴포넌트의 문구', () => {
    test.each([...CLIENT_CASES, ...EXISTING_PROP_CASES, ...SERVER_CASES])(
        '$name: 넘기지 않으면 기본 문구를 쓴다',
        async ({ createScene, clickSelectors, defaults }) => {
            const { labels, hasLeakedLabels } = await readRenderedLabels(await createScene(), clickSelectors)

            expect(labels).toEqual(expect.arrayContaining([...defaults]))
            expect(hasLeakedLabels).toBe(false)
        },
    )

    test.each([...CLIENT_CASES, ...EXISTING_PROP_CASES])(
        '$name: LocaleProvider 의 문구를 따른다',
        async ({ createScene, clickSelectors, english }) => {
            expectEnglishOnly(await readRenderedLabels(withEnglishLabels(await createScene()), clickSelectors), english)
        },
    )

    test.each([...CLIENT_CASES, ...SERVER_CASES])('$name: labels 로 넘긴 문구를 쓴다', async ({ createScene, clickSelectors, english }) => {
        expectEnglishOnly(await readRenderedLabels(await createScene(ENGLISH_LABELS), clickSelectors), english)
    })
})

describe('이미 있던 문구 속성', () => {
    test('ArticleFilter 의 tagFilterLabel 은 labels 와 LocaleProvider 보다 강하고 보이는 글자와 이름에 함께 쓰인다', async () => {
        const { ArticleFilter } = await import('../components/article-filter')
        const { labels } = await readRenderedLabels(
            withEnglishLabels(<ArticleFilter categories={[]} tags={TAGS} tagFilterLabel='Topics' labels={{ tagFilterLabel: 'From labels' }} />),
        )

        expect(labels.filter((label) => label === 'Topics')).toHaveLength(2)
        expect(labels).not.toContain('From labels')
        expect(labels).not.toContain(ENGLISH_LABELS.articleFilter.tagFilterLabel)
    })

    test('Combobox 의 placeholder 와 searchPlaceholder 는 labels 와 LocaleProvider 보다 강하다', async () => {
        const { Combobox } = await import('../components/combobox')
        const { labels } = await readRenderedLabels(
            withEnglishLabels(
                <Combobox
                    options={[]}
                    value=''
                    onChange={ignoreValue}
                    placeholder='Pick a city'
                    searchPlaceholder='Find a city'
                    labels={{ placeholder: 'From labels', searchPlaceholder: 'From labels', emptyMessage: 'No city' }}
                />,
            ),
            [COMBOBOX_SELECTOR],
        )

        expect(labels).toEqual(expect.arrayContaining(['Pick a city', 'Find a city', 'No city']))
        expect(labels).not.toContain('From labels')
        expect(labels).not.toContain(ENGLISH_LABELS.combobox.placeholder)
        expect(labels).not.toContain(ENGLISH_LABELS.combobox.searchPlaceholder)
    })

    test('Command 의 placeholder 는 labels 와 LocaleProvider 보다 강하다', async () => {
        const { Command } = await import('../components/command')
        const { labels } = await readRenderedLabels(
            withEnglishLabels(<Command items={[]} placeholder='Jump to' labels={{ placeholder: 'From labels' }} />),
        )

        expect(labels.filter((label) => label === 'Jump to')).toHaveLength(2)
        expect(labels).not.toContain('From labels')
        expect(labels).not.toContain(ENGLISH_LABELS.command.placeholder)
    })

    test('DataTable 의 emptyMessage 는 LocaleProvider 보다 강하다', async () => {
        const { DataTable } = await import('../components/data-table')
        const { labels } = await readRenderedLabels(
            withEnglishLabels(<DataTable columns={[{ key: 'id', header: 'ID' }]} data={[]} emptyMessage='No scores' />),
        )

        expect(labels).toEqual(['ID', 'No scores'])
    })

    test('InputOtp 의 ariaLabel 은 LocaleProvider 보다 강하다', async () => {
        const { InputOtp } = await import('../components/input-otp')
        const { labels } = await readRenderedLabels(withEnglishLabels(<InputOtp length={1} value='' onChange={ignoreValue} ariaLabel='Login code' />))

        expect(labels).toEqual(['Login code', 'Login code 1'])
    })
})
