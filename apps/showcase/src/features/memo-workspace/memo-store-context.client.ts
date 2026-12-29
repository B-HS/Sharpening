'use client'

import { createContext, use } from 'react'
import type { Memo, MemoBlock, MemoComment, MemoPanel, MemoStage } from '@entities/memo/memo.type'

type MemoPatch = Partial<Pick<Memo, 'title' | 'blocks' | 'folderId' | 'isPinned'>>

export type MemoStoreValue = {
    memos: readonly Memo[]
    visibleMemos: readonly Memo[]
    folderId: string
    folderName: string
    selectedMemo: Memo | null
    comments: readonly MemoComment[]
    activeBlockId: string | null
    panel: MemoPanel | null
    revisionId: string | null
    stage: MemoStage
    isSearchOpen: boolean
    setSearchOpen: (isOpen: boolean) => void
    setStage: (stage: MemoStage) => void
    setPanel: (panel: MemoPanel | null) => void
    setRevisionId: (revisionId: string | null) => void
    setActiveBlockId: (blockId: string | null) => void
    selectFolder: (folderId: string) => void
    openMemo: (memoId: string) => void
    createMemo: () => void
    updateMemo: (memoId: string, patch: MemoPatch) => void
    updateBlocks: (blocks: readonly MemoBlock[]) => void
    removeMemo: (memoId: string) => void
    addComment: (blockId: string, text: string) => void
}

export const MemoStoreContext = createContext<MemoStoreValue | null>(null)

export const useMemoStore = () => {
    const store = use(MemoStoreContext)

    if (store === null) {
        throw new Error('useMemoStore 는 MemoStoreProvider 안에서만 쓸 수 있습니다.')
    }

    return store
}
