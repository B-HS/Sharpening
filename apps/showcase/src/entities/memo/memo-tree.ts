import type { MemoFolder } from '@entities/memo/memo.type'

export type MemoTreeRow = {
    folder: MemoFolder
    depth: number
    hasChildren: boolean
    isExpanded: boolean
    position: number
    siblingCount: number
}

type MemoTreeAction = { type: 'focus'; folderId: string } | { type: 'toggle'; folderId: string } | null

export const createMemoTreeRows = (
    folders: readonly MemoFolder[],
    expandedIds: ReadonlySet<string>,
    parentId: string | null = null,
    depth = 0,
): readonly MemoTreeRow[] => {
    const siblings = folders.filter((folder) => folder.parentId === parentId)

    return siblings.flatMap((folder, index) => {
        const hasChildren = folders.some((candidate) => candidate.parentId === folder.id)
        const isExpanded = hasChildren && expandedIds.has(folder.id)
        const row = { folder, depth, hasChildren, isExpanded, position: index + 1, siblingCount: siblings.length }

        return isExpanded ? [row, ...createMemoTreeRows(folders, expandedIds, folder.id, depth + 1)] : [row]
    })
}

export const listMemoFolderIds = (folders: readonly MemoFolder[], folderId: string): readonly string[] => [
    folderId,
    ...folders.filter((folder) => folder.parentId === folderId).flatMap((folder) => listMemoFolderIds(folders, folder.id)),
]

const focusRow = (row: MemoTreeRow | undefined): MemoTreeAction => (row ? { type: 'focus', folderId: row.folder.id } : null)

export const resolveMemoTreeKey = (rows: readonly MemoTreeRow[], folderId: string, key: string): MemoTreeAction => {
    const index = rows.findIndex((row) => row.folder.id === folderId)
    const row = rows[index]

    if (!row) {
        return null
    }

    switch (key) {
        case 'ArrowDown':
            return focusRow(rows[index + 1])
        case 'ArrowUp':
            return focusRow(rows[index - 1])
        case 'Home':
            return focusRow(rows[0])
        case 'End':
            return focusRow(rows.at(-1))
        case 'ArrowRight':
            if (!row.hasChildren) return null
            return row.isExpanded ? focusRow(rows[index + 1]) : { type: 'toggle', folderId }
        case 'ArrowLeft':
            if (row.isExpanded) return { type: 'toggle', folderId }
            return focusRow(rows.find((candidate) => candidate.folder.id === row.folder.parentId))
        default:
            return null
    }
}
