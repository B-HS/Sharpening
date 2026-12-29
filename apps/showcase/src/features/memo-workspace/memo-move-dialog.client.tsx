'use client'

import { Check, Folder } from 'lucide-react'
import type { FC } from 'react'
import { MEMO_FOLDERS } from '@entities/memo/memo.constant'
import { readMemoTitle } from '@entities/memo/memo-search'
import { createMemoTreeRows } from '@entities/memo/memo-tree'
import type { Memo } from '@entities/memo/memo.type'
import { useMemoStore } from '@features/memo-workspace/memo-store-context.client'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@shared/ui/dialog'

const INDENT_PX = 16
const BASE_PADDING_PX = 16
const ALL_ROWS = createMemoTreeRows(MEMO_FOLDERS, new Set(MEMO_FOLDERS.map((folder) => folder.id)))

type MemoMoveDialogProps = {
    memo: Memo | null
    onClose: () => void
}

export const MemoMoveDialog: FC<MemoMoveDialogProps> = ({ memo, onClose }) => {
    const { updateMemo } = useMemoStore()

    const handleSelect = (folderId: string) => {
        if (memo) updateMemo(memo.id, { folderId })

        onClose()
    }

    return (
        <Dialog open={memo !== null} onOpenChange={(isOpen) => !isOpen && onClose()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>폴더로 옮기기</DialogTitle>
                    <DialogDescription>{memo && `'${readMemoTitle(memo)}' 메모를 둘 폴더를 고르세요.`}</DialogDescription>
                </DialogHeader>
                <ul className='flex min-h-0 flex-col overflow-y-auto'>
                    {ALL_ROWS.map(({ folder, depth }) => (
                        <li key={folder.id} className='flex h-9 shrink-0 items-stretch border-b border-border text-xs last:border-b-0'>
                            <button
                                type='button'
                                aria-current={memo?.folderId === folder.id ? 'true' : undefined}
                                onClick={() => handleSelect(folder.id)}
                                style={{ paddingInlineStart: `${depth * INDENT_PX + BASE_PADDING_PX}px` }}
                                className='flex min-w-0 flex-1 items-center gap-2 pe-4 text-start transition-colors outline-none hover:bg-muted/60 focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset'>
                                <Folder aria-hidden='true' className='block size-4 shrink-0 text-muted-foreground' />
                                <span className='min-w-0 flex-1 truncate leading-normal'>{folder.name}</span>
                                {memo?.folderId === folder.id && <Check aria-hidden='true' className='block size-3.5 shrink-0' />}
                            </button>
                        </li>
                    ))}
                </ul>
            </DialogContent>
        </Dialog>
    )
}
