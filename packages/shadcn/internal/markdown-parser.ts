export type MarkdownTocItem = {
    id: string
    level: 1 | 2 | 3 | 4 | 5 | 6
    text: string
}

export type MarkdownCalloutTone = 'note' | 'tip' | 'important' | 'warning' | 'caution'

export type MarkdownAlign = 'left' | 'center' | 'right'

export type MarkdownListItem = {
    text: string
    isChecked?: boolean
}

export type MarkdownBlock =
    | { type: 'heading'; level: 1 | 2 | 3 | 4 | 5 | 6; id: string; text: string }
    | { type: 'code'; language: string; filename?: string; code: string }
    | { type: 'table'; headers: readonly string[]; alignments: readonly MarkdownAlign[]; rows: readonly (readonly string[])[] }
    | { type: 'list'; isOrdered: boolean; items: readonly MarkdownListItem[] }
    | { type: 'blockquote'; tone?: MarkdownCalloutTone; lines: readonly string[] }
    | { type: 'hr' }
    | { type: 'paragraph'; lines: readonly string[] }

export type MarkdownInlineNode =
    | { type: 'text'; value: string }
    | { type: 'strong'; children: readonly MarkdownInlineNode[] }
    | { type: 'em'; children: readonly MarkdownInlineNode[] }
    | { type: 'del'; children: readonly MarkdownInlineNode[] }
    | { type: 'u'; children: readonly MarkdownInlineNode[] }
    | { type: 'kbd'; value: string }
    | { type: 'code'; value: string }
    | { type: 'link'; href: string; label: string; isExternal: boolean }
    | { type: 'image'; src: string; alt: string }

/**
 * Generates a deterministic GitHub-style heading slug supporting Korean and ASCII text.
 */
export const slugifyHeading = (text: string): string => {
    const cleaned = text
        .trim()
        .toLowerCase()
        .replace(/[`*_~[\]()]/g, '')
        .replace(/[^\p{L}\p{N}\s-]/gu, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')

    return cleaned || 'section'
}

/**
 * Validates URLs and rejects unsafe executable schemes such as javascript: or data:text/html.
 */
export const sanitizeMarkdownUrl = (rawUrl: string): string | null => {
    const trimmed = rawUrl.trim()

    if (!trimmed) {
        return null
    }

    if (trimmed.startsWith('#') || trimmed.startsWith('/') || trimmed.startsWith('./') || trimmed.startsWith('../')) {
        return trimmed
    }

    if (/^(?:https?:|mailto:|tel:)/i.test(trimmed)) {
        return trimmed
    }

    if (/^data:image\/(?:png|jpeg|jpg|webp|gif|svg\+xml);base64,/i.test(trimmed) || /^blob:/i.test(trimmed)) {
        return trimmed
    }

    return null
}

const splitTableRow = (line: string): readonly string[] => {
    const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '')
    return trimmed.split('|').map((cell) => cell.trim())
}

const isTableSeparatorRow = (line: string): boolean => {
    const cells = splitTableRow(line)
    return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell))
}

const parseTableAlignments = (line: string): readonly MarkdownAlign[] =>
    splitTableRow(line).map((cell) => {
        if (cell.startsWith(':') && cell.endsWith(':')) {
            return 'center'
        }
        if (cell.endsWith(':')) {
            return 'right'
        }
        return 'left'
    })

const parseFenceHeader = (info: string): { language: string; filename?: string } => {
    const trimmed = info.trim()
    if (!trimmed) {
        return { language: 'text' }
    }

    const parts = trimmed.split(/\s+/)
    const language = parts[0] || 'text'
    const rest = parts.slice(1).join(' ')
    const titleMatch = rest.match(/(?:title|file)=["']?([^"'\s]+)["']?/) ?? (rest ? [rest, rest] : null)

    return {
        language,
        filename: titleMatch?.[1],
    }
}

const isBlockBoundary = (line: string, nextLine?: string): boolean => {
    const trimmed = line.trim()
    if (!trimmed) {
        return true
    }
    if (/^```/.test(trimmed)) {
        return true
    }
    if (/^#{1,6}\s+/.test(trimmed)) {
        return true
    }
    if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
        return true
    }
    if (/^>\s?/.test(trimmed)) {
        return true
    }
    if (/^(?:[-*+]\s+|\d+\.\s+)/.test(trimmed)) {
        return true
    }
    if (trimmed.includes('|') && nextLine !== undefined && isTableSeparatorRow(nextLine)) {
        return true
    }
    return false
}

/**
 * Parses GFM Markdown text into structured block AST nodes with unique heading IDs.
 */
export const parseMarkdownBlocks = (content: string): readonly MarkdownBlock[] => {
    const normalized = content.replace(/\r\n/g, '\n')
    const lines = normalized.split('\n')
    const blocks: MarkdownBlock[] = []
    const slugCounts = new Map<string, number>()

    const createUniqueSlug = (headingText: string) => {
        const base = slugifyHeading(headingText)
        const count = slugCounts.get(base) ?? 0
        slugCounts.set(base, count + 1)
        return count === 0 ? base : `${base}-${count}`
    }

    let cursor = 0

    while (cursor < lines.length) {
        const rawLine = lines[cursor] ?? ''
        const trimmed = rawLine.trim()

        if (!trimmed) {
            cursor += 1
            continue
        }

        if (trimmed === '\u200B') {
            blocks.push({ type: 'paragraph', lines: ['\u200B'] })
            cursor += 1
            continue
        }

        if (trimmed.startsWith('```')) {
            const { language, filename } = parseFenceHeader(trimmed.slice(3))
            const codeLines: string[] = []
            cursor += 1

            while (cursor < lines.length && !(lines[cursor] ?? '').trim().startsWith('```')) {
                codeLines.push(lines[cursor] ?? '')
                cursor += 1
            }

            if (cursor < lines.length) {
                cursor += 1
            }

            blocks.push({ type: 'code', language, filename, code: codeLines.join('\n') })
            continue
        }

        const headingMatch = trimmed.match(/^(#{1,6})\s+(.*)$/)
        if (headingMatch) {
            const level = headingMatch[1].length as 1 | 2 | 3 | 4 | 5 | 6
            const text = headingMatch[2].replace(/\s+#+\s*$/, '').trim()
            blocks.push({ type: 'heading', level, id: createUniqueSlug(text), text })
            cursor += 1
            continue
        }

        if (/^(?:-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
            blocks.push({ type: 'hr' })
            cursor += 1
            continue
        }

        const nextLine = lines[cursor + 1]
        if (trimmed.includes('|') && nextLine !== undefined && isTableSeparatorRow(nextLine)) {
            const headers = splitTableRow(rawLine)
            const alignments = parseTableAlignments(nextLine)
            const rows: (readonly string[])[] = []
            cursor += 2

            while (cursor < lines.length) {
                const candidate = (lines[cursor] ?? '').trim()
                if (!candidate || !candidate.includes('|')) {
                    break
                }
                rows.push(splitTableRow(candidate))
                cursor += 1
            }

            blocks.push({ type: 'table', headers, alignments, rows })
            continue
        }

        if (/^>\s?/.test(trimmed)) {
            const quoteLines: string[] = []
            while (cursor < lines.length && /^>\s?/.test((lines[cursor] ?? '').trim())) {
                quoteLines.push((lines[cursor] ?? '').trim().replace(/^>\s?/, ''))
                cursor += 1
            }

            const firstQuote = quoteLines[0] ?? ''
            const calloutMatch = firstQuote.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]$/i)

            if (calloutMatch) {
                const tone = calloutMatch[1].toLowerCase() as MarkdownCalloutTone
                blocks.push({ type: 'blockquote', tone, lines: quoteLines.slice(1) })
            } else {
                blocks.push({ type: 'blockquote', lines: quoteLines })
            }
            continue
        }

        const isOrderedStart = /^\d+\.\s+/.test(trimmed)
        const isUnorderedStart = /^[-*+]\s+/.test(trimmed)

        if (isOrderedStart || isUnorderedStart) {
            const items: MarkdownListItem[] = []
            const pattern = isOrderedStart ? /^\d+\.\s+(.*)$/ : /^[-*+]\s+(.*)$/

            while (cursor < lines.length) {
                const candidate = (lines[cursor] ?? '').trim()
                const itemMatch = candidate.match(pattern)
                if (!itemMatch) {
                    break
                }

                const rawItem = itemMatch[1]
                const taskMatch = rawItem.match(/^\[(x|X| )\]\s+(.*)$/)

                if (taskMatch) {
                    items.push({
                        text: taskMatch[2],
                        isChecked: taskMatch[1].toLowerCase() === 'x',
                    })
                } else {
                    items.push({ text: rawItem })
                }

                cursor += 1
            }

            blocks.push({ type: 'list', isOrdered: isOrderedStart, items })
            continue
        }

        const paragraphLines: string[] = [rawLine]
        cursor += 1

        while (cursor < lines.length && !isBlockBoundary(lines[cursor] ?? '', lines[cursor + 1])) {
            paragraphLines.push(lines[cursor] ?? '')
            cursor += 1
        }

        blocks.push({ type: 'paragraph', lines: paragraphLines })
    }

    return blocks
}

/**
 * Extracts heading entries for table-of-contents navigation directly from Markdown text.
 */
export const extractMarkdownToc = (content: string): readonly MarkdownTocItem[] =>
    parseMarkdownBlocks(content)
        .filter((block): block is Extract<MarkdownBlock, { type: 'heading' }> => block.type === 'heading')
        .map((block) => ({
            id: block.id,
            level: block.level,
            text: block.text,
        }))

const INLINE_PATTERN =
    /(!\[([^\]]*)\]\(([^)\s]+)\)|\[([^\]]+)\]\(([^)\s]+)\)|`([^`\n]+)`|<u>([\s\S]*?)<\/u>|<kbd>([^<\n]+)<\/kbd>|\*\*([^*\n]+)\*\*|~~([^~\n]+)~~|\*([^*\n]+)\*)/g

/**
 * Parses inline GFM formatting into safe inline AST nodes without raw HTML injection.
 */
export const parseMarkdownInline = (text: string): readonly MarkdownInlineNode[] => {
    const nodes: MarkdownInlineNode[] = []
    let cursor = 0

    for (const match of text.matchAll(INLINE_PATTERN)) {
        const start = match.index ?? 0
        const fullMatch = match[0]

        if (start > cursor) {
            nodes.push({ type: 'text', value: text.slice(cursor, start) })
        }

        if (match[2] !== undefined && match[3] !== undefined) {
            const safeSrc = sanitizeMarkdownUrl(match[3])
            if (safeSrc) {
                nodes.push({ type: 'image', alt: match[2], src: safeSrc })
            } else {
                nodes.push({ type: 'text', value: match[2] })
            }
        } else if (match[4] !== undefined && match[5] !== undefined) {
            const safeHref = sanitizeMarkdownUrl(match[5])
            if (safeHref) {
                nodes.push({
                    type: 'link',
                    label: match[4],
                    href: safeHref,
                    isExternal: /^https?:\/\//i.test(safeHref),
                })
            } else {
                nodes.push({ type: 'text', value: match[4] })
            }
        } else if (match[6] !== undefined) {
            nodes.push({ type: 'code', value: match[6] })
        } else if (match[7] !== undefined) {
            nodes.push({ type: 'u', children: parseMarkdownInline(match[7]) })
        } else if (match[8] !== undefined) {
            nodes.push({ type: 'kbd', value: match[8] })
        } else if (match[9] !== undefined) {
            nodes.push({ type: 'strong', children: parseMarkdownInline(match[9]) })
        } else if (match[10] !== undefined) {
            nodes.push({ type: 'del', children: parseMarkdownInline(match[10]) })
        } else if (match[11] !== undefined) {
            nodes.push({ type: 'em', children: parseMarkdownInline(match[11]) })
        }

        cursor = start + fullMatch.length
    }

    if (cursor < text.length) {
        nodes.push({ type: 'text', value: text.slice(cursor) })
    }

    return nodes
}
