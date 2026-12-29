import type { MemoBlock, MemoBlockKind } from '@entities/memo/memo.type'
import { MEMO_BLOCK_KINDS, MEMO_MAX_INDENT } from '@entities/memo/memo.constant'

export type MemoBlockEdit = {
    blocks: readonly MemoBlock[]
    focus: { blockId: string; caret: number } | null
}

const CONTINUED_KINDS: readonly MemoBlockKind[] = ['check', 'quote']

export const updateMemoBlock = (blocks: readonly MemoBlock[], blockId: string, patch: Partial<MemoBlock>) =>
    blocks.map((block) => (block.id === blockId ? { ...block, ...patch } : block))

export const splitMemoBlock = (blocks: readonly MemoBlock[], blockId: string, caret: number, nextBlockId: string): MemoBlockEdit => {
    const index = blocks.findIndex((block) => block.id === blockId)
    const block = blocks[index]

    if (!block) {
        return { blocks, focus: null }
    }

    const isContinued = CONTINUED_KINDS.includes(block.kind)

    if (isContinued && block.text === '') {
        return { blocks: updateMemoBlock(blocks, blockId, { kind: 'text', indent: 0, isChecked: undefined }), focus: { blockId, caret: 0 } }
    }

    const nextBlock: MemoBlock = {
        id: nextBlockId,
        kind: isContinued ? block.kind : 'text',
        text: block.text.slice(caret),
        indent: block.indent,
    }

    return {
        blocks: [...blocks.slice(0, index), { ...block, text: block.text.slice(0, caret) }, nextBlock, ...blocks.slice(index + 1)],
        focus: { blockId: nextBlockId, caret: 0 },
    }
}

export const mergeMemoBlock = (blocks: readonly MemoBlock[], blockId: string): MemoBlockEdit => {
    const index = blocks.findIndex((block) => block.id === blockId)
    const block = blocks[index]
    const previous = blocks[index - 1]

    if (!block) {
        return { blocks, focus: null }
    }

    if (block.kind !== 'text') {
        return { blocks: updateMemoBlock(blocks, blockId, { kind: 'text', isChecked: undefined }), focus: { blockId, caret: 0 } }
    }

    if (!previous) {
        return { blocks, focus: null }
    }

    if (previous.kind === 'divider') {
        return { blocks: blocks.filter((candidate) => candidate.id !== previous.id), focus: { blockId, caret: 0 } }
    }

    return {
        blocks: updateMemoBlock(blocks, previous.id, { text: `${previous.text}${block.text}` }).filter((candidate) => candidate.id !== blockId),
        focus: { blockId: previous.id, caret: previous.text.length },
    }
}

export const moveMemoBlock = (blocks: readonly MemoBlock[], blockId: string, targetIndex: number): readonly MemoBlock[] => {
    const block = blocks.find((candidate) => candidate.id === blockId)

    if (!block || targetIndex < 0 || targetIndex >= blocks.length) {
        return blocks
    }

    return blocks.filter((candidate) => candidate.id !== blockId).toSpliced(targetIndex, 0, block)
}

export const removeMemoBlock = (blocks: readonly MemoBlock[], blockId: string): readonly MemoBlock[] =>
    blocks.length > 1 ? blocks.filter((block) => block.id !== blockId) : updateMemoBlock(blocks, blockId, { kind: 'text', text: '', indent: 0 })

export const applyMemoBlockKind = (blocks: readonly MemoBlock[], blockId: string, kind: MemoBlockKind, nextBlockId: string): MemoBlockEdit => {
    const index = blocks.findIndex((block) => block.id === blockId)
    const block = blocks[index]

    if (!block) {
        return { blocks, focus: null }
    }

    if (kind !== 'divider') {
        return { blocks: updateMemoBlock(blocks, blockId, { kind, isChecked: undefined }), focus: { blockId, caret: block.text.length } }
    }

    const divider: MemoBlock = { id: nextBlockId, kind: 'divider', text: '', indent: 0 }

    return { blocks: blocks.toSpliced(index, 0, divider), focus: { blockId, caret: block.text.length } }
}

export const indentMemoBlock = (blocks: readonly MemoBlock[], blockId: string, step: number): readonly MemoBlock[] =>
    blocks.map((block) => (block.id === blockId ? { ...block, indent: Math.min(MEMO_MAX_INDENT, Math.max(0, block.indent + step)) } : block))

export const duplicateMemoBlock = (blocks: readonly MemoBlock[], blockId: string, nextBlockId: string): readonly MemoBlock[] =>
    blocks.flatMap((block) => (block.id === blockId ? [block, { ...block, id: nextBlockId }] : [block]))

export const readMemoMark = (text: string) => {
    const matched = MEMO_BLOCK_KINDS.find(({ kind, mark }) => mark !== '' && (kind === 'divider' ? text === mark : text.startsWith(`${mark} `)))

    return matched ? { kind: matched.kind, text: matched.kind === 'divider' ? '' : text.slice(matched.mark.length + 1) } : null
}

export const readMemoSlashQuery = (text: string) => (/^\/\S*$/.test(text) ? text.slice(1) : null)

export const listMemoSlashKinds = (query: string) =>
    MEMO_BLOCK_KINDS.filter(({ label, keyword }) => label.includes(query) || keyword.includes(query.toLowerCase()))

export const resolveMemoDropIndex = (blockCenters: readonly number[], draggedIndex: number, pointerY: number) =>
    blockCenters.filter((center, index) => index !== draggedIndex && center < pointerY).length

export const countMemoCharacters = (blocks: readonly MemoBlock[]) => blocks.reduce((total, block) => total + block.text.length, 0)
