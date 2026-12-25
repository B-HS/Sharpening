import type { ReactNode } from 'react'

type HighlightTokenKind = 'plain' | 'keyword' | 'string' | 'number' | 'comment' | 'type' | 'property'

export type HighlightToken = {
    kind: HighlightTokenKind
    text: string
}

const KEYWORD_SET = new Set([
    'as',
    'async',
    'await',
    'break',
    'case',
    'catch',
    'class',
    'const',
    'continue',
    'default',
    'delete',
    'do',
    'else',
    'enum',
    'export',
    'extends',
    'false',
    'finally',
    'fn',
    'for',
    'from',
    'func',
    'if',
    'implements',
    'import',
    'in',
    'instanceof',
    'interface',
    'let',
    'match',
    'new',
    'null',
    'of',
    'package',
    'private',
    'protected',
    'pub',
    'public',
    'readonly',
    'return',
    'select',
    'static',
    'struct',
    'switch',
    'throw',
    'true',
    'try',
    'type',
    'typeof',
    'undefined',
    'var',
    'void',
    'where',
    'while',
    'yield',
])

const TOKEN_CLASS: Record<HighlightTokenKind, string | undefined> = {
    plain: undefined,
    keyword: 'text-signal',
    string: 'text-success',
    number: 'text-warning tabular-nums',
    comment: 'text-muted-foreground italic',
    type: 'text-info',
    property: 'text-foreground',
}

const URL_SCHEME_TAIL_MAX_LENGTH = 31
const URL_PATTERN = `\\b[A-Za-z][\\w+.-]{0,${URL_SCHEME_TAIL_MAX_LENGTH}}:\\/\\/(?=\\S)[^\\s'"\`<>]*`

const TOKEN_PATTERN = new RegExp(
    `(${URL_PATTERN}|` +
        '\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/|#[^\\n]*|\'(?:\\\\.|[^\'\\\\])*\'|"(?:\\\\.|[^"\\\\])*"|`(?:\\\\.|[^`\\\\])*`|\\b\\d+(?:\\.\\d+)?\\b|\\b[A-Za-z_$][\\w$]*\\b)',
    'g',
)

/**
 * Tokenizes a single line of source code into semantic highlight spans.
 */
export const tokenizeCodeLine = (line: string, language?: string): readonly HighlightToken[] => {
    const normalizedLang = (language ?? '').toLowerCase()
    const isShellLike =
        normalizedLang === 'bash' || normalizedLang === 'sh' || normalizedLang === 'zsh' || normalizedLang === 'py' || normalizedLang === 'python'
    const tokens: HighlightToken[] = []
    let cursor = 0

    for (const match of line.matchAll(TOKEN_PATTERN)) {
        const start = match.index ?? 0
        const value = match[0]

        if (start > cursor) {
            tokens.push({ kind: 'plain', text: line.slice(cursor, start) })
        }

        let kind: HighlightTokenKind = 'plain'

        if (value.startsWith('//') || value.startsWith('/*') || (isShellLike && value.startsWith('#'))) {
            kind = 'comment'
        } else if (value.startsWith("'") || value.startsWith('"') || value.startsWith('`')) {
            kind = 'string'
        } else if (/^\d/.test(value)) {
            kind = 'number'
        } else if (KEYWORD_SET.has(value)) {
            kind = 'keyword'
        } else if (/^[A-Z][A-Za-z0-9_]*$/.test(value)) {
            kind = 'type'
        }

        tokens.push({ kind, text: value })
        cursor = start + value.length
    }

    if (cursor < line.length) {
        tokens.push({ kind: 'plain', text: line.slice(cursor) })
    }

    return tokens
}

/**
 * Renders syntax-highlighted tokens for a code line using Sharpening semantic colors.
 */
export const renderHighlightedLine = (line: string, language?: string): ReactNode => {
    if (line.length === 0) {
        return ' '
    }

    const tokens = tokenizeCodeLine(line, language)

    return tokens.map((token, index) => {
        const tokenClass = TOKEN_CLASS[token.kind]

        if (!tokenClass) {
            return token.text
        }

        return (
            <span key={`${index}-${token.kind}`} className={tokenClass}>
                {token.text}
            </span>
        )
    })
}
