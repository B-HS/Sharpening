import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { renderHighlightedLine, tokenizeCodeLine } from '../internal/code-highlight'

const LONG_LINE_LENGTH = 200_000
const LONG_LINE_TIMEOUT_MS = 1000

const readTexts = (line: string, kind: string, language?: string) =>
    tokenizeCodeLine(line, language)
        .filter((token) => token.kind === kind)
        .map((token) => token.text)

const joinTokens = (line: string, language?: string) =>
    tokenizeCodeLine(line, language)
        .map((token) => token.text)
        .join('')

describe('CodeBlock 주소 색', () => {
    test('따옴표 밖 주소는 통째로 본문 색이다', () => {
        const lines = [
            ['curl https://example.com/new/3000#top -H "Accept: text/html"', 'https://example.com/new/3000#top', 'bash'],
            ['git clone git+ssh://git@example.com/type.git', 'git+ssh://git@example.com/type.git', 'bash'],
            ['DATABASE_URL=postgresql://user@localhost:5432/default', 'postgresql://user@localhost:5432/default', 'bash'],
            ['주소https://example.com', 'https://example.com', 'text'],
            ['background: url(https://example.com/a.png);', 'https://example.com/a.png);', 'css'],
        ] as const

        for (const [line, url, language] of lines) {
            expect(readTexts(line, 'plain', language)).toContain(url)
            expect(readTexts(line, 'comment', language)).toEqual([])
            expect(readTexts(line, 'number', language)).toEqual([])
            expect(readTexts(line, 'keyword', language)).toEqual([])
            expect(joinTokens(line, language)).toBe(line)
        }
    })

    test('주소는 공백, 따옴표, 꺾쇠 앞에서 끝난다', () => {
        expect(readTexts('curl https://example.com # 상태 확인', 'comment', 'bash')).toEqual(['# 상태 확인'])
        expect(readTexts('fetch https://example.com // 상태 확인', 'comment')).toEqual(['// 상태 확인'])
        expect(readTexts('curl https://"$HOST"/v1', 'string', 'bash')).toEqual(['"$HOST"'])
        expect(readTexts('curl https://"$HOST"/v1', 'comment', 'bash')).toEqual([])
        expect(readTexts('<a>https://example.com</a>', 'plain')).toContain('https://example.com')
        expect(readTexts('curl https://<host>/v1', 'comment', 'bash')).toEqual([])
    })

    test('따옴표 안 주소는 문자열 색이다', () => {
        const line = "const url = 'https://example.com'"

        expect(readTexts(line, 'string')).toEqual(["'https://example.com'"])
        expect(readTexts(line, 'comment')).toEqual([])
    })

    test('실제 주석은 지금처럼 주석 색이다', () => {
        const lines = [
            ['const total = 1 // 합계', '// 합계', 'ts'],
            ['const total = 1 //합계', '//합계', 'ts'],
            ['// https://example.com 참고', '// https://example.com 참고', 'ts'],
            ['# https://example.com 참고', '# https://example.com 참고', 'bash'],
            ['/* https://example.com */', '/* https://example.com */', 'ts'],
            ['port: // 설명', '// 설명', 'ts'],
            ['default: // 설명', '// 설명', 'ts'],
            ['case 1://설명', '//설명', 'ts'],
            ['https://', '//', 'ts'],
        ] as const

        for (const [line, comment, language] of lines) {
            expect(readTexts(line, 'comment', language)).toEqual([comment])
            expect(joinTokens(line, language)).toBe(line)
        }
    })

    test('주소는 span 없이 그린다', () => {
        expect(renderToStaticMarkup(<code>{renderHighlightedLine('curl https://example.com', 'bash')}</code>)).toBe(
            '<code>curl https://example.com</code>',
        )
    })

    test(
        '이름처럼 보이는 글자가 아주 길게 이어져도 느려지지 않는다',
        () => {
            const line = 'a-'.repeat(LONG_LINE_LENGTH / 2)

            expect(joinTokens(line)).toHaveLength(LONG_LINE_LENGTH)
        },
        LONG_LINE_TIMEOUT_MS,
    )
})
