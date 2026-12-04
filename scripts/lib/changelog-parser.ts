/**
 * One bullet of a Keep a Changelog document with the version section and change category it belongs to.
 */
export type ChangelogEntry = {
    index: number
    version: string
    date: string | null
    category: string
    text: string
}

const VERSION_HEADING_PATTERN = /^##\s+\[([^\]]+)\](?:\s+-\s+(\d{4}-\d{2}-\d{2}))?\s*$/
const CATEGORY_HEADING_PATTERN = /^###\s+(.+?)\s*$/
const BULLET_PATTERN = /^-\s+(.*)$/
const CONTINUATION_PATTERN = /^\s{2,}(\S.*)$/
const INLINE_CODE_PATTERN = /`([^`]+)`/g
const LEADING_IDENTIFIER_PATTERN = /^([A-Za-z][\w-]*)(?:$|\s)/

type ParseState = {
    version: string | null
    date: string | null
    category: string | null
    entries: readonly ChangelogEntry[]
}

const appendToLastEntry = (entries: readonly ChangelogEntry[], text: string) => {
    const last = entries.at(-1)

    if (!last) {
        return entries
    }

    return [...entries.slice(0, -1), { ...last, text: `${last.text} ${text}` }]
}

/**
 * Parses version sections (`## [x.y.z] - YYYY-MM-DD`, `## [Unreleased]`), category headings (`### ...`) and bullet entries in document order.
 */
export const parseChangelog = (markdown: string) =>
    markdown.split('\n').reduce<ParseState>(
        (state, line) => {
            const versionMatch = VERSION_HEADING_PATTERN.exec(line)

            if (versionMatch) {
                return { ...state, version: versionMatch[1] ?? null, date: versionMatch[2] ?? null, category: null }
            }

            const categoryMatch = CATEGORY_HEADING_PATTERN.exec(line)

            if (categoryMatch && state.version) {
                return { ...state, category: categoryMatch[1] ?? null }
            }

            const bulletMatch = BULLET_PATTERN.exec(line)

            if (bulletMatch && state.version && state.category) {
                const entry = {
                    index: state.entries.length,
                    version: state.version,
                    date: state.date,
                    category: state.category,
                    text: (bulletMatch[1] ?? '').trim(),
                }
                return { ...state, entries: [...state.entries, entry] }
            }

            const continuationMatch = CONTINUATION_PATTERN.exec(line)

            if (continuationMatch && state.category) {
                return { ...state, entries: appendToLastEntry(state.entries, (continuationMatch[1] ?? '').trim()) }
            }

            return state
        },
        { version: null, date: null, category: null, entries: [] },
    ).entries

/**
 * Returns the leading identifier of every inline code span whose identifier is followed by the end of the span or whitespace
 * (`Button size='bar'` yields `Button`, `Dialog.Content` yields nothing).
 */
export const collectInlineCodeIdentifiers = (text: string) =>
    new Set(Array.from(text.matchAll(INLINE_CODE_PATTERN)).flatMap((match) => LEADING_IDENTIFIER_PATTERN.exec(match[1] ?? '')?.[1] ?? []))
