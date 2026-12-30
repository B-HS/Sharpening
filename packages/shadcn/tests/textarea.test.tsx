import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { Textarea } from '../components/textarea'

const LABEL = '리뷰 코멘트'
const LAYOUT_CLASS = 'flex-1'
const TEXTAREA_PATTERN = /<textarea[^>]*>/
const SCROLLBAR_SLOT = 'data-slot="textarea-scrollbar"'

const readMarkup = () => renderToStaticMarkup(<Textarea aria-label={LABEL} className={LAYOUT_CLASS} rows={3} />)

describe('Textarea 스크롤바', () => {
    test('속성과 className 은 감싸는 요소 없이 textarea 에 그대로 간다', () => {
        const [textarea = ''] = readMarkup().match(TEXTAREA_PATTERN) ?? []

        expect(textarea).toContain(`aria-label="${LABEL}"`)
        expect(textarea).toContain('rows="3"')
        expect(textarea).toContain(LAYOUT_CLASS)
    })

    test('막대는 textarea 앞의 형제라 textarea 가 마지막 자식으로 남는다', () => {
        const markup = readMarkup()

        expect(markup.indexOf(SCROLLBAR_SLOT)).toBeGreaterThan(-1)
        expect(markup.indexOf(SCROLLBAR_SLOT)).toBeLessThan(markup.search(TEXTAREA_PATTERN))
        expect(markup.endsWith('</textarea>')).toBe(true)
    })
})
