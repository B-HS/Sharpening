import type { Memo } from '@entities/memo/memo.type'

export type MemoSearchResult = {
    memo: Memo
    snippet: string
}

export type MemoTextPart = {
    text: string
    isHit: boolean
}

const SNIPPET_LEAD_LENGTH = 12

const normalize = (text: string) => text.toLocaleLowerCase('ko')

export const readMemoTitle = (memo: Memo) => (memo.title === '' ? '새 메모' : memo.title)

export const readMemoPreview = (memo: Memo) => memo.blocks.find((block) => block.text !== '')?.text ?? '내용 없음'

const createSnippet = (text: string, query: string) => {
    const start = normalize(text).indexOf(normalize(query)) - SNIPPET_LEAD_LENGTH

    return start > 0 ? `…${text.slice(start)}` : text
}

export const searchMemos = (memos: readonly Memo[], query: string): readonly MemoSearchResult[] => {
    const keyword = query.trim()

    if (keyword === '') {
        return memos.map((memo) => ({ memo, snippet: readMemoPreview(memo) }))
    }

    return memos.flatMap((memo) => {
        const matchedBlock = memo.blocks.find((block) => normalize(block.text).includes(normalize(keyword)))

        if (matchedBlock) {
            return [{ memo, snippet: createSnippet(matchedBlock.text, keyword) }]
        }

        return normalize(memo.title).includes(normalize(keyword)) ? [{ memo, snippet: readMemoPreview(memo) }] : []
    })
}

export const splitMemoText = (text: string, query: string): readonly MemoTextPart[] => {
    const keyword = query.trim()
    const start = keyword === '' ? -1 : normalize(text).indexOf(normalize(keyword))

    if (start < 0) {
        return text === '' ? [] : [{ text, isHit: false }]
    }

    const end = start + keyword.length
    const lead = start > 0 ? [{ text: text.slice(0, start), isHit: false }] : []

    return [...lead, { text: text.slice(start, end), isHit: true }, ...splitMemoText(text.slice(end), keyword)]
}
