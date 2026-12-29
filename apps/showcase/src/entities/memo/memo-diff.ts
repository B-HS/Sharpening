import type { MemoBlock } from '@entities/memo/memo.type'

export type MemoDiffRow = {
    kind: 'same' | 'added' | 'removed'
    block: MemoBlock
}

const isSameBlock = (before: MemoBlock, after: MemoBlock) =>
    before.kind === after.kind && before.text === after.text && (before.isChecked ?? false) === (after.isChecked ?? false)

const createLengths = (before: readonly MemoBlock[], after: readonly MemoBlock[]) =>
    before.reduceRight<readonly (readonly number[])[]>(
        (rows, beforeBlock) => {
            const below = rows[0]
            const row = after.reduceRight<readonly number[]>(
                (cells, afterBlock, column) => [
                    isSameBlock(beforeBlock, afterBlock) ? (below[column + 1] ?? 0) + 1 : Math.max(below[column] ?? 0, cells[0]),
                    ...cells,
                ],
                [0],
            )

            return [row, ...rows]
        },
        [Array.from({ length: after.length + 1 }, () => 0)],
    )

export const diffMemoBlocks = (before: readonly MemoBlock[], after: readonly MemoBlock[]): readonly MemoDiffRow[] => {
    const lengths = createLengths(before, after)

    const walk = (row: number, column: number): readonly MemoDiffRow[] => {
        const beforeBlock = before[row]
        const afterBlock = after[column]

        if (!beforeBlock) {
            return after.slice(column).map((block) => ({ kind: 'added', block }))
        }

        if (!afterBlock) {
            return before.slice(row).map((block) => ({ kind: 'removed', block }))
        }

        if (isSameBlock(beforeBlock, afterBlock)) {
            return [{ kind: 'same', block: afterBlock }, ...walk(row + 1, column + 1)]
        }

        return lengths[row + 1][column] >= lengths[row][column + 1]
            ? [{ kind: 'removed', block: beforeBlock }, ...walk(row + 1, column)]
            : [{ kind: 'added', block: afterBlock }, ...walk(row, column + 1)]
    }

    return walk(0, 0)
}
