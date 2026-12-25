import { z } from 'zod'
import { ADMIN_DOCUMENT_KINDS } from '@entities/admin-console/admin-console.constant'
import type { AdminDocumentValues } from '@entities/admin-console/admin-console.schema'
import { documentEditorSchema } from '@features/admin-console/document-editor.schema'

const JSON_INDENT = 4
const JSON_TOKEN_PATTERN =
    /"(?:[^"\\\p{Cc}]|\\(?:["\\/bfnrt]|u[\da-fA-F]{4}))*"|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?|true|false|null|[^ \t\r\n]/gu
const JSON_LITERAL_PATTERN = /^(?:".*"|-?\d.*|true|false|null)$/u

const EXPECTATION_MESSAGE = {
    value: '값이 필요합니다.',
    key: '큰따옴표로 묶은 이름이 필요합니다.',
    colon: '이름 뒤에 콜론이 필요합니다.',
    separator: '쉼표나 닫는 괄호가 필요합니다.',
    end: '닫는 괄호 뒤에 다른 글자가 있습니다.',
} as const

const TRAILING_COMMA_MESSAGE = '닫는 괄호 앞의 쉼표를 지우세요.'
const UNCLOSED_TEXT_MESSAGE = '큰따옴표가 닫히지 않았거나 쓸 수 없는 글자가 있습니다.'

const VALUE_TYPE_LABEL: Readonly<Partial<Record<string, string>>> = {
    string: '글자',
    boolean: 'true 또는 false',
    array: '대괄호 목록',
    object: '중괄호 객체',
}

const documentJsonSchema = z.strictObject({
    title: z.string(),
    slug: z.string(),
    kind: z.enum(ADMIN_DOCUMENT_KINDS),
    isPublished: z.boolean(),
    body: z.string(),
    tags: z.array(z.string()).refine((tags) => new Set(tags).size === tags.length, '같은 태그가 두 번 있습니다.'),
}) satisfies z.ZodType<AdminDocumentValues>

type JsonContainer = {
    isArray: boolean
    path: readonly (string | number)[]
    key: string | number
}

export type DocumentJsonIssue = {
    line: number
    message: string
}

type DocumentJsonResult = {
    values: AdminDocumentValues | null
    issue: DocumentJsonIssue | null
}

const toPathKey = (path: readonly PropertyKey[]) => path.map(String).join('.')

const inspectJson = (text: string) => {
    const lineByPath = new Map<string, number>()
    const stack: JsonContainer[] = []
    let expected: keyof typeof EXPECTATION_MESSAGE = 'value'
    let canClose = false
    let lastLine = 1

    const getExpectedAfterValue = () => (stack.length > 0 ? 'separator' : 'end')

    for (const match of text.matchAll(JSON_TOKEN_PATTERN)) {
        const token = match[0]
        const line = text.slice(0, match.index).split('\n').length
        const container = stack.at(-1)
        const isOpening = token === '{' || token === '['
        const isClosing = container !== undefined && token === (container.isArray ? ']' : '}')

        if (token === '"') {
            return { lineByPath, lastLine, issue: { line, message: UNCLOSED_TEXT_MESSAGE } }
        }

        if (isClosing && !canClose && (expected === 'key' || container.isArray)) {
            return { lineByPath, lastLine, issue: { line: lastLine, message: TRAILING_COMMA_MESSAGE } }
        }

        if (isClosing && canClose) {
            stack.pop()
            expected = getExpectedAfterValue()
            canClose = stack.length > 0
        } else if (container && expected === 'separator' && token === ',') {
            container.key = typeof container.key === 'number' ? container.key + 1 : container.key
            expected = container.isArray ? 'value' : 'key'
            canClose = false
        } else if (expected === 'colon' && token === ':') {
            expected = 'value'
        } else if (container && expected === 'key' && token.startsWith('"')) {
            container.key = String(JSON.parse(token))
            lineByPath.set(toPathKey([...container.path, container.key]), line)
            expected = 'colon'
            canClose = false
        } else if (expected === 'value' && (isOpening || JSON_LITERAL_PATTERN.test(token))) {
            const path = container ? [...container.path, container.key] : []

            if (container?.isArray) {
                lineByPath.set(toPathKey(path), line)
            }

            if (isOpening) {
                const isArray = token === '['

                stack.push({ isArray, path, key: isArray ? 0 : '' })
                expected = isArray ? 'value' : 'key'
                canClose = true
            } else {
                expected = getExpectedAfterValue()
                canClose = stack.length > 0
            }
        } else {
            const isMissingMark = expected === 'separator' || expected === 'colon'

            return { lineByPath, lastLine, issue: { line: isMissingMark ? lastLine : line, message: EXPECTATION_MESSAGE[expected] } }
        }

        lastLine = line
    }

    return { lineByPath, lastLine, issue: expected === 'end' ? null : { line: lastLine, message: EXPECTATION_MESSAGE[expected] } }
}

const toSchemaMessage = (issue: z.core.$ZodIssue, isMissing: boolean) => {
    const name = toPathKey(issue.path)

    if (issue.code === 'unrecognized_keys') {
        return `${issue.keys[0]}: 쓸 수 없는 이름입니다.`
    }

    if (isMissing) {
        return `${name}: 항목이 빠졌습니다.`
    }

    if (issue.code === 'invalid_type') {
        return `${name || '문서'}: ${VALUE_TYPE_LABEL[issue.expected] ?? issue.expected} 형식이어야 합니다.`
    }

    if (issue.code === 'invalid_value') {
        return `${name}: ${issue.values.map(String).join(', ')} 중 하나여야 합니다.`
    }

    return `${name}: ${issue.message}`
}

export const stringifyDocumentValues = ({ title, slug, kind, isPublished, tags, body }: AdminDocumentValues) =>
    JSON.stringify({ title, slug, kind, isPublished, tags, body }, null, JSON_INDENT)

export const readDocumentJson = (text: string): DocumentJsonResult => {
    const { lineByPath, lastLine, issue: syntaxIssue } = inspectJson(text)

    if (syntaxIssue) {
        return { values: null, issue: syntaxIssue }
    }

    const toIssue = (issue: z.core.$ZodIssue | undefined): DocumentJsonIssue | null => {
        if (!issue) {
            return null
        }

        const path = issue.code === 'unrecognized_keys' ? issue.keys.slice(0, 1) : issue.path
        const line = path.length === 0 ? 1 : lineByPath.get(toPathKey(path))

        return { line: line ?? lastLine, message: toSchemaMessage(issue, line === undefined) }
    }

    const shape = documentJsonSchema.safeParse(JSON.parse(text))

    if (!shape.success) {
        const { issues } = shape.error

        return { values: null, issue: toIssue(issues.find(({ code }) => code === 'unrecognized_keys') ?? issues[0]) }
    }

    return { values: shape.data, issue: toIssue(documentEditorSchema.safeParse(shape.data).error?.issues[0]) }
}
