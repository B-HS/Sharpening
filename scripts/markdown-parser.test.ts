import { describe, expect, test } from 'bun:test'
import {
    extractMarkdownToc,
    parseMarkdownBlocks,
    parseMarkdownInline,
    sanitizeMarkdownUrl,
    slugifyHeading,
} from '../packages/shadcn/internal/markdown-parser'

describe('동기 SSR GFM Markdown 파서', () => {
    test('한글 및 영문 헤딩에서 결정적 슬러그와 중복 번호 TOC를 추출한다', () => {
        expect(slugifyHeading('1. 2D 관성 물리 VirtualScroll')).toBe('1-2d-관성-물리-virtualscroll')

        const toc = extractMarkdownToc('# 개요\n\n## 개요\n\n### 세부 항목')
        expect(toc).toEqual([
            { id: '개요', level: 1, text: '개요' },
            { id: '개요-1', level: 2, text: '개요' },
            { id: '세부-항목', level: 3, text: '세부 항목' },
        ])
    })

    test('코드 블록, GFM 표, 체크리스트, GitHub 콜아웃 블록을 정확히 파싱한다', () => {
        const sample = [
            '> [!IMPORTANT]',
            '> 2단 헤더와 사이드바 헤더 높이를 맞춥니다.',
            '',
            '```ts title="demo.ts"',
            'const value = 42',
            '```',
            '',
            '| 항목 | 값 |',
            '| :--- | ---: |',
            '| 높이 | 40px |',
            '',
            '- [x] 완료 항목',
            '- [ ] 대기 항목',
        ].join('\n')

        const blocks = parseMarkdownBlocks(sample)
        expect(blocks.map((block) => block.type)).toEqual(['blockquote', 'code', 'table', 'list'])

        const quote = blocks[0]
        expect(quote?.type === 'blockquote' ? quote.tone : undefined).toBe('important')

        const code = blocks[1]
        expect(code?.type === 'code' ? code.filename : undefined).toBe('demo.ts')

        const table = blocks[2]
        expect(table?.type === 'table' ? table.alignments : []).toEqual(['left', 'right'])

        const list = blocks[3]
        expect(list?.type === 'list' ? list.items.map((item) => item.isChecked) : []).toEqual([true, false])
    })

    test('위험한 URL 스킴은 차단하고 u/kbd 인라인 태그 화이트리스트를 안전하게 파싱한다', () => {
        expect(sanitizeMarkdownUrl('javascript:alert(1)')).toBeNull()
        expect(sanitizeMarkdownUrl('data:text/html,<script>alert(1)</script>')).toBeNull()
        expect(sanitizeMarkdownUrl('https://sharpning.dev')).toBe('https://sharpning.dev')
        expect(sanitizeMarkdownUrl('/tech-blog')).toBe('/tech-blog')

        const nodes = parseMarkdownInline('**굵게** <u>밑줄</u> <kbd>Ctrl+B</kbd> [악성](javascript:void(0))')
        expect(nodes.some((node) => node.type === 'strong')).toBe(true)
        expect(nodes.some((node) => node.type === 'u')).toBe(true)
        expect(nodes.some((node) => node.type === 'kbd')).toBe(true)
        expect(nodes.some((node) => node.type === 'link')).toBe(false)
    })
})
