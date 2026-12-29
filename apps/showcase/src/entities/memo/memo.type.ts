export type MemoFolder = {
    id: string
    parentId: string | null
    name: string
}

export type MemoBlockKind = 'text' | 'heading' | 'check' | 'quote' | 'divider'

export type MemoBlock = {
    id: string
    kind: MemoBlockKind
    text: string
    indent: number
    isChecked?: boolean
}

export type MemoListGroup = 'today' | 'yesterday' | 'week'

export type Memo = {
    id: string
    folderId: string
    title: string
    editedLabel: string
    group: MemoListGroup
    isPinned: boolean
    blocks: readonly MemoBlock[]
}

export type MemoComment = {
    id: string
    memoId: string
    blockId: string
    author: string
    timeLabel: string
    text: string
}

export type MemoRevision = {
    id: string
    memoId: string
    timeLabel: string
    summary: string
    blocks: readonly MemoBlock[]
}

export type MemoPanel = { kind: 'comments' } | { kind: 'peek'; memoId: string }

export type MemoStage = 'folders' | 'list' | 'memo'
