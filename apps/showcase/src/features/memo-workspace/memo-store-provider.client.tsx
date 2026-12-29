'use client'

import { useState, type FC, type ReactNode } from 'react'
import { toast } from 'sonner'
import { MEMO_ALL_FOLDER_ID, MEMO_AUTHOR, MEMO_COMMENTS, MEMO_FOLDERS, MEMO_LIST } from '@entities/memo/memo.constant'
import { listMemoFolderIds } from '@entities/memo/memo-tree'
import { readMemoTitle } from '@entities/memo/memo-search'
import type { Memo, MemoComment, MemoPanel, MemoStage } from '@entities/memo/memo.type'
import { MemoStoreContext, type MemoStoreValue } from '@features/memo-workspace/memo-store-context.client'

const ALL_FOLDER_NAME = '모든 메모'
const UNTITLED_FOLDER_ID = MEMO_FOLDERS[0].id
const CLOCK_FORMAT = new Intl.DateTimeFormat('ko-KR', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })

const readClockLabel = () => CLOCK_FORMAT.format(new Date())

const filterMemos = (memos: readonly Memo[], folderId: string) => {
    if (folderId === MEMO_ALL_FOLDER_ID) {
        return memos
    }

    const folderIds = listMemoFolderIds(MEMO_FOLDERS, folderId)

    return memos.filter((memo) => folderIds.includes(memo.folderId))
}

type MemoStoreProviderProps = {
    children: ReactNode
}

export const MemoStoreProvider: FC<MemoStoreProviderProps> = ({ children }) => {
    const [memos, setMemos] = useState<readonly Memo[]>(MEMO_LIST)
    const [comments, setComments] = useState<readonly MemoComment[]>(MEMO_COMMENTS)
    const [folderId, setFolderId] = useState(MEMO_ALL_FOLDER_ID)
    const [memoId, setMemoId] = useState<string | null>(MEMO_LIST[0].id)
    const [panel, setPanel] = useState<MemoPanel | null>(null)
    const [activeBlockId, setActiveBlockId] = useState<string | null>(null)
    const [revisionId, setRevisionId] = useState<string | null>(null)
    const [stage, setStage] = useState<MemoStage>('list')
    const [isSearchOpen, setSearchOpen] = useState(false)

    const visibleMemos = filterMemos(memos, folderId)
    const folderName = MEMO_FOLDERS.find((folder) => folder.id === folderId)?.name ?? ALL_FOLDER_NAME

    const updateMemo: MemoStoreValue['updateMemo'] = (targetId, patch) =>
        setMemos((prev) =>
            prev.map((memo) => {
                if (memo.id !== targetId) return memo

                const isEdited = patch.title !== undefined || patch.blocks !== undefined

                return { ...memo, ...patch, ...(isEdited && { editedLabel: readClockLabel(), group: 'today' }) }
            }),
        )

    const openMemo = (nextId: string) => {
        setMemoId(nextId)
        setActiveBlockId(null)
        setRevisionId(null)
        setStage('memo')
        setPanel((prev) => (prev?.kind === 'peek' ? null : prev))
    }

    const selectFolder = (nextFolderId: string) => {
        setFolderId(nextFolderId)
        setStage('list')
    }

    const createMemo = () => {
        const id = crypto.randomUUID()
        const memo: Memo = {
            id,
            folderId: folderId === MEMO_ALL_FOLDER_ID ? UNTITLED_FOLDER_ID : folderId,
            title: '',
            editedLabel: readClockLabel(),
            group: 'today',
            isPinned: false,
            blocks: [{ id: crypto.randomUUID(), kind: 'text', text: '', indent: 0 }],
        }

        setMemos((prev) => [memo, ...prev])
        openMemo(id)
    }

    const removeMemo = (targetId: string) => {
        const removedIndex = memos.findIndex((memo) => memo.id === targetId)
        const removedMemo = memos[removedIndex]

        if (!removedMemo) return

        setMemos((prev) => prev.filter((memo) => memo.id !== targetId))
        setPanel((prev) => (prev?.kind === 'peek' && prev.memoId === targetId ? null : prev))

        if (memoId === targetId) {
            setMemoId(visibleMemos.find((memo) => memo.id !== targetId)?.id ?? null)
            setActiveBlockId(null)
            setRevisionId(null)
        }

        toast(`'${readMemoTitle(removedMemo)}' 메모를 지웠습니다`, {
            action: { label: '되돌리기', onClick: () => setMemos((prev) => prev.toSpliced(removedIndex, 0, removedMemo)) },
        })
    }

    const addComment = (blockId: string, text: string) => {
        if (memoId === null) return

        setComments((prev) => [...prev, { id: crypto.randomUUID(), memoId, blockId, author: MEMO_AUTHOR, timeLabel: readClockLabel(), text }])
    }

    const store: MemoStoreValue = {
        memos,
        visibleMemos,
        folderId,
        folderName,
        selectedMemo: memos.find((memo) => memo.id === memoId) ?? null,
        comments: comments.filter((comment) => comment.memoId === memoId),
        panel,
        activeBlockId,
        revisionId,
        stage,
        isSearchOpen,
        setSearchOpen,
        setStage,
        setPanel,
        setRevisionId,
        setActiveBlockId,
        selectFolder,
        openMemo,
        createMemo,
        updateMemo,
        updateBlocks: (blocks) => {
            if (memoId !== null) updateMemo(memoId, { blocks })
        },
        removeMemo,
        addComment,
    }

    return <MemoStoreContext value={store}>{children}</MemoStoreContext>
}
