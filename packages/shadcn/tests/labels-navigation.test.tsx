import { describe, expect, test } from 'bun:test'
import { LocaleProvider } from '../lib/locale'
import { ENGLISH_LABELS } from './support/english-labels'
import { findHangulLabels, readRenderedLabels, useDomEnvironment } from './support/rendered-labels'
import { withEnglishLabels } from './support/with-english-labels'

const CHRISTMAS = new Date(2026, 11, 25)
const SLIDES = [{ id: 'first', label: 'Frame 1', content: 'A' }]
const DATE_PICKER_SELECTOR = '[data-slot="date-picker"]'

useDomEnvironment()

describe('Breadcrumb 문구', () => {
    test('넘기지 않으면 기본 문구가 나온다', async () => {
        const { Breadcrumb, BreadcrumbEllipsis } = await import('../components/breadcrumb')
        const { labels } = await readRenderedLabels(
            <Breadcrumb>
                <BreadcrumbEllipsis />
            </Breadcrumb>,
        )

        expect(labels).toEqual(['breadcrumb', '생략됨'])
    })

    test('labels 로 넘긴 문구로 바뀐다', async () => {
        const { BreadcrumbEllipsis } = await import('../components/breadcrumb')
        const { labels, hasLeakedLabels } = await readRenderedLabels(<BreadcrumbEllipsis labels={ENGLISH_LABELS.breadcrumb} />)

        expect(labels).toEqual(['Omitted'])
        expect(hasLeakedLabels).toBe(false)
    })
})

describe('Pagination 문구', () => {
    test('넘기지 않으면 기본 문구가 나온다', async () => {
        const { Pagination, PaginationNext, PaginationPrevious } = await import('../components/pagination')
        const { labels } = await readRenderedLabels(
            <Pagination>
                <PaginationPrevious href='#previous' />
                <PaginationNext href='#next' />
            </Pagination>,
        )

        expect(labels).toEqual(['페이지 이동', '이전 페이지', '다음 페이지', '이전', '다음'])
    })

    test('labels 와 aria-label 로 넘긴 문구로 바뀐다', async () => {
        const { Pagination, PaginationNext, PaginationPrevious } = await import('../components/pagination')
        const { labels, hasLeakedLabels } = await readRenderedLabels(
            <Pagination aria-label={ENGLISH_LABELS.pagination.navigation}>
                <PaginationPrevious href='#previous' labels={ENGLISH_LABELS.pagination} />
                <PaginationNext href='#next' labels={ENGLISH_LABELS.pagination} />
            </Pagination>,
        )

        expect(labels).toEqual(['Pages', 'Previous page', 'Next page', 'Previous', 'Next'])
        expect(hasLeakedLabels).toBe(false)
    })

    test('이미 있던 aria-label 과 children 이 labels 보다 강하다', async () => {
        const { PaginationNext, PaginationPrevious } = await import('../components/pagination')
        const { labels } = await readRenderedLabels(
            <>
                <PaginationPrevious href='#previous' aria-label='Newer posts' labels={ENGLISH_LABELS.pagination}>
                    Newer
                </PaginationPrevious>
                <PaginationNext href='#next' aria-label='Older posts' labels={ENGLISH_LABELS.pagination}>
                    Older
                </PaginationNext>
            </>,
        )

        expect(labels).toEqual(['Newer posts', 'Older posts', 'Newer', 'Older'])
    })
})

describe('Paginator 문구', () => {
    test('넘기지 않으면 기본 문구가 나온다', async () => {
        const { Paginator } = await import('../components/paginator')
        const { labels } = await readRenderedLabels(<Paginator currentPage={2} totalPages={3} />)

        expect(labels).toEqual(['페이지 이동', '첫 페이지', '이전 페이지', '다음 페이지', '마지막 페이지', '이전', '1', '2', '3', '다음'])
    })

    test('provider 의 문구를 안의 Pagination 까지 넘긴다', async () => {
        const { Paginator } = await import('../components/paginator')
        const { labels, hasLeakedLabels } = await readRenderedLabels(withEnglishLabels(<Paginator currentPage={2} totalPages={3} />))

        expect(labels).toEqual(['Pages', 'First page', 'Previous page', 'Next page', 'Last page', 'Previous', '1', '2', '3', 'Next'])
        expect(hasLeakedLabels).toBe(false)
    })

    test('labels 로 넘긴 문구만 provider 의 문구를 덮는다', async () => {
        const { Paginator } = await import('../components/paginator')
        const { labels } = await readRenderedLabels(
            withEnglishLabels(<Paginator currentPage={2} totalPages={3} labels={{ navigation: 'Post pages', next: 'Older' }} />),
        )

        expect(labels).toEqual(['Post pages', 'First page', 'Previous page', 'Next page', 'Last page', 'Previous', '1', '2', '3', 'Older'])
    })
})

describe('Calendar 문구', () => {
    test('넘기지 않으면 기본 문구와 한국어 날짜가 나온다', async () => {
        const { Calendar } = await import('../components/calendar')
        const { labels } = await readRenderedLabels(<Calendar selected={CHRISTMAS} />)

        expect(labels.slice(0, 4)).toEqual(['이전 달', '다음 달', '2026년 12월 달력', '2026년 12월 1일'])
        expect(labels).toContain('2026년 12월 25일')
        expect(labels.slice(labels.indexOf('2026.12')).slice(0, 9)).toEqual(['2026.12', '일', '월', '화', '수', '목', '금', '토', '1'])
    })

    test('provider 의 언어와 문구로 바뀐다', async () => {
        const { Calendar } = await import('../components/calendar')
        const { labels, hasLeakedLabels } = await readRenderedLabels(withEnglishLabels(<Calendar selected={CHRISTMAS} />))

        expect(labels).toEqual(
            expect.arrayContaining(['Previous month', 'Next month', 'Calendar, December 2026', 'December 2026', 'December 25, 2026', 'Sun', 'Sat']),
        )
        expect(findHangulLabels(labels)).toEqual([])
        expect(hasLeakedLabels).toBe(false)
    })

    test('언어만 넘기면 날짜 형식만 바뀌고 문구는 기본 문구로 남는다', async () => {
        const { Calendar } = await import('../components/calendar')
        const { labels } = await readRenderedLabels(
            <LocaleProvider locale='ja'>
                <Calendar selected={CHRISTMAS} />
            </LocaleProvider>,
        )

        expect(labels).toEqual(expect.arrayContaining(['이전 달', '다음 달', '2026年12月 달력', '2026.12', '2026年12月25日', '日', '土']))
    })

    test('labels 의 자리표시를 채우고 provider 보다 강하다', async () => {
        const { Calendar } = await import('../components/calendar')
        const { labels } = await readRenderedLabels(
            withEnglishLabels(<Calendar selected={CHRISTMAS} labels={{ heading: '{month}/{year}', grid: 'Release dates, {yearMonth}' }} />),
        )

        expect(labels).toEqual(expect.arrayContaining(['Previous month', '12/2026', 'Release dates, December 2026']))
    })
})

describe('유효하지 않은 날짜', () => {
    const invalidDate = new Date(Number.NaN)

    test('Calendar 는 넘기지 않은 것으로 다룬다', async () => {
        const { Calendar } = await import('../components/calendar')
        const { labels: currentMonth } = await readRenderedLabels(<Calendar />)
        const { labels: invalidSelected } = await readRenderedLabels(<Calendar selected={invalidDate} />)
        const { labels: invalidDefaultMonth } = await readRenderedLabels(<Calendar defaultMonth={invalidDate} />)
        const { labels: fallbackMonth } = await readRenderedLabels(<Calendar selected={invalidDate} defaultMonth={CHRISTMAS} />)

        expect(invalidSelected).toEqual(currentMonth)
        expect(invalidDefaultMonth).toEqual(currentMonth)
        expect(fallbackMonth).toContain('2026.12')
    })

    test('DatePicker 는 달력을 연다', async () => {
        const { DatePicker } = await import('../components/date-picker')
        const { labels } = await readRenderedLabels(<DatePicker value={invalidDate} />, [DATE_PICKER_SELECTOR])

        expect(labels).toEqual(expect.arrayContaining(['이전 달', '다음 달']))
    })
})

describe('DatePicker 문구', () => {
    test('넘기지 않으면 기본 문구가 나온다', async () => {
        const { DatePicker } = await import('../components/date-picker')
        const { labels } = await readRenderedLabels(<DatePicker ariaLabel='Start' />)

        expect(labels).toEqual(['Start, 날짜 선택', '날짜 선택'])
    })

    test('provider 의 문구를 트리거와 열린 달력이 함께 쓴다', async () => {
        const { DatePicker } = await import('../components/date-picker')
        const { labels, hasLeakedLabels } = await readRenderedLabels(withEnglishLabels(<DatePicker ariaLabel='Start' />), [DATE_PICKER_SELECTOR])

        expect(labels).toEqual(expect.arrayContaining(['Start, Select a date', 'Select a date', 'Previous month', 'Next month']))
        expect(findHangulLabels(labels)).toEqual([])
        expect(hasLeakedLabels).toBe(false)
    })

    test('이미 있던 placeholder 가 provider 보다 강하고 고른 날짜의 표기는 그대로다', async () => {
        const { DatePicker } = await import('../components/date-picker')
        const { labels } = await readRenderedLabels(
            withEnglishLabels(
                <>
                    <DatePicker placeholder='Any day' />
                    <DatePicker placeholder='Any day' ariaLabel='Start' value={CHRISTMAS} />
                </>,
            ),
        )

        expect(labels).toEqual(['Start, 2026-12-25', 'Any day', '2026-12-25'])
    })
})

describe('GoToTop 문구', () => {
    test('넘기지 않으면 기본 문구가 나온다', async () => {
        const { GoToTop } = await import('../components/go-to-top')
        const { labels } = await readRenderedLabels(<GoToTop />)

        expect(labels).toEqual(['맨 위로 이동'])
    })

    test('provider 의 문구로 바뀐다', async () => {
        const { GoToTop } = await import('../components/go-to-top')
        const { labels, hasLeakedLabels } = await readRenderedLabels(withEnglishLabels(<GoToTop />))

        expect(labels).toEqual(['Go to top'])
        expect(hasLeakedLabels).toBe(false)
    })

    test('이미 있던 ariaLabel 이 provider 보다 강하다', async () => {
        const { GoToTop } = await import('../components/go-to-top')
        const { labels } = await readRenderedLabels(withEnglishLabels(<GoToTop ariaLabel='Back to the first post' />))

        expect(labels).toEqual(['Back to the first post'])
    })
})

describe('Carousel 문구', () => {
    test('넘기지 않으면 기본 문구가 나온다', async () => {
        const { Carousel } = await import('../components/carousel')
        const { labels } = await readRenderedLabels(<Carousel slides={SLIDES} />)

        expect(labels).toEqual(expect.arrayContaining(['프레임 캐러셀', 'carousel', 'slide', '이전 슬라이드', '다음 슬라이드']))
    })

    test('provider 의 문구로 바뀐다', async () => {
        const { Carousel } = await import('../components/carousel')
        const { labels, hasLeakedLabels } = await readRenderedLabels(
            <LocaleProvider
                locale='en'
                labels={{ carousel: { ...ENGLISH_LABELS.carousel, roleDescription: 'frame viewer', slideRoleDescription: 'frame' } }}>
                <Carousel slides={SLIDES} />
            </LocaleProvider>,
        )

        expect(labels).toEqual(expect.arrayContaining(['Frame carousel', 'frame viewer', 'frame', 'Previous slide', 'Next slide']))
        expect(findHangulLabels(labels)).toEqual([])
        expect(hasLeakedLabels).toBe(false)
    })

    test('이미 있던 ariaLabel 이 labels 보다, labels 가 provider 보다 강하다', async () => {
        const { Carousel } = await import('../components/carousel')
        const { labels } = await readRenderedLabels(
            withEnglishLabels(<Carousel slides={SLIDES} ariaLabel='Scanned frames' labels={{ ariaLabel: 'Frames', nextSlide: 'Next frame' }} />),
        )

        expect(labels).toEqual(expect.arrayContaining(['Scanned frames', 'Previous slide', 'Next frame']))
        expect(labels).not.toContain('Frames')
    })

    test('슬라이드가 없으면 아무것도 그리지 않는다', async () => {
        const { Carousel } = await import('../components/carousel')
        const { labels } = await readRenderedLabels(<Carousel slides={[]} />)

        expect(labels).toEqual([])
    })
})
