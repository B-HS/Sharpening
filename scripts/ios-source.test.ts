import { describe, expect, test } from 'bun:test'
import path from 'node:path'
import { Glob } from 'bun'

const SOURCES_DIR = path.resolve(import.meta.dir, '..', 'ios', 'Sources', 'SharpeningUI')
const GENERATED_FILE = 'Tokens/SpTokens.generated.swift'
const PAINT_FILE = 'Theme/SpPaint.swift'
const SURFACE_FILE = 'Theme/SpSurface.swift'

type Rule = {
    name: string
    pattern: RegExp
    allowedFiles: readonly string[]
}

const RULES: readonly Rule[] = [
    { name: '직접 적은 색', pattern: /Color\((?:red:|hue:|white:|\.sRGB|hex)|#colorLiteral|UIColor\(|0x[0-9A-Fa-f]{6}/, allowedFiles: [] },
    { name: '600 을 넘는 굵기', pattern: /\.bold\b|\.heavy\b|\.black\)\s*$|weight: \.(?:bold|heavy|black)/, allowedFiles: [] },
    { name: '재질 파일 밖의 그림자', pattern: /\.shadow\(/, allowedFiles: [SURFACE_FILE] },
    { name: '재질 파일 밖의 유리', pattern: /glassEffect\(/, allowedFiles: [SURFACE_FILE] },
    { name: '숫자로 적은 반경', pattern: /cornerRadius: \d/, allowedFiles: [] },
    { name: '숫자로 적은 높이', pattern: /(?:minHeight|maxHeight|height): \d/, allowedFiles: [] },
    { name: '탄성 움직임', pattern: /\.(?:bouncy|spring|interactiveSpring)\b/, allowedFiles: [] },
]

const readSources = async () => {
    const files = await Array.fromAsync(new Glob('**/*.swift').scan({ cwd: SOURCES_DIR }))
    const handwritten = files.filter((file) => file !== GENERATED_FILE && file !== PAINT_FILE)

    return Promise.all(handwritten.map(async (file) => ({ file, lines: (await Bun.file(path.join(SOURCES_DIR, file)).text()).split('\n') })))
}

describe('iOS 패키지 소스', () => {
    test.each(RULES.map((rule) => [rule.name, rule] as const))('%s 이 없다', async (_, rule) => {
        const sources = await readSources()
        const violations = sources
            .filter(({ file }) => !rule.allowedFiles.includes(file))
            .flatMap(({ file, lines }) => lines.flatMap((line, index) => (rule.pattern.test(line) ? [`${file}:${index + 1} ${line.trim()}`] : [])))

        expect(sources.length).toBeGreaterThan(0)
        expect(violations).toEqual([])
    })

    test('코드 주석은 공개 API 의 문서 주석뿐이다', async () => {
        const sources = await readSources()
        const comments = sources.flatMap(({ file, lines }) =>
            lines.flatMap((line, index) => (/(^|\s)\/\/(?!\/)/.test(line) ? [`${file}:${index + 1} ${line.trim()}`] : [])),
        )

        expect(comments).toEqual([])
    })
})
