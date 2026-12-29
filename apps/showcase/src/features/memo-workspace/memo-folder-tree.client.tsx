'use client'

import { ChevronRight, Folder, FolderOpen } from 'lucide-react'
import { useRef, useState, type FC, type KeyboardEvent } from 'react'
import { MEMO_ALL_FOLDER_ID, MEMO_FOLDERS } from '@entities/memo/memo.constant'
import { createMemoTreeRows, listMemoFolderIds, resolveMemoTreeKey } from '@entities/memo/memo-tree'
import { useMemoStore } from '@features/memo-workspace/memo-store-context.client'
import { cn } from '@shared/lib/cn'
import { SidebarNavItem } from '@shared/ui/sidebar'

const TREE_LABEL = '폴더'
const INDENT_PX = 16
const BASE_PADDING_PX = 12
const INITIAL_EXPANDED_IDS = ['work', 'work-server']

export const MemoFolderTree: FC = () => {
    const rowRefs = useRef(new Map<string, HTMLButtonElement>())

    const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(new Set(INITIAL_EXPANDED_IDS))
    const [focusedId, setFocusedId] = useState(MEMO_FOLDERS[0].id)

    const { memos, folderId, selectFolder } = useMemoStore()
    const rows = createMemoTreeRows(MEMO_FOLDERS, expandedIds)
    const tabStopId = rows.some((row) => row.folder.id === focusedId) ? focusedId : rows[0].folder.id

    const toggle = (targetId: string) =>
        setExpandedIds((prev) => new Set(prev.has(targetId) ? [...prev].filter((id) => id !== targetId) : [...prev, targetId]))

    const countMemos = (targetId: string) => {
        const folderIds = listMemoFolderIds(MEMO_FOLDERS, targetId)

        return memos.filter((memo) => folderIds.includes(memo.folderId)).length
    }

    const handleKeyDown = (event: KeyboardEvent, targetId: string) => {
        const action = resolveMemoTreeKey(rows, targetId, event.key)

        if (action === null) return

        event.preventDefault()

        if (action.type === 'toggle') {
            toggle(action.folderId)
            return
        }

        rowRefs.current.get(action.folderId)?.focus()
    }

    return (
        <div role='tree' aria-label={TREE_LABEL} data-slot='memo-folder-tree' className='flex flex-col'>
            {rows.map(({ folder, depth, hasChildren, isExpanded, position, siblingCount }) => {
                const FolderIcon = isExpanded ? FolderOpen : Folder
                const isSelected = folderId !== MEMO_ALL_FOLDER_ID && folder.id === folderId

                return (
                    <SidebarNavItem
                        key={folder.id}
                        asChild
                        isActive={isSelected}
                        aria-current={undefined}
                        trailing={countMemos(folder.id)}
                        icon={
                            <span aria-hidden='true' className='flex items-center gap-1.5'>
                                <span
                                    data-slot='memo-folder-toggle'
                                    className='flex h-9 w-3 items-center justify-center'
                                    onClick={(event) => {
                                        if (!hasChildren) return

                                        event.stopPropagation()
                                        toggle(folder.id)
                                    }}>
                                    {hasChildren && (
                                        <ChevronRight
                                            className={cn(
                                                'size-3 transition-transform duration-150 ease-standard rtl:-scale-x-100',
                                                isExpanded && 'rotate-90 rtl:rotate-90',
                                            )}
                                        />
                                    )}
                                </span>
                                <FolderIcon className='size-4' />
                            </span>
                        }
                        style={{ paddingInlineStart: `${depth * INDENT_PX + BASE_PADDING_PX}px` }}
                        className={cn(
                            'w-full min-w-0 gap-1.5 text-start outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset',
                            !isSelected && 'font-normal',
                        )}>
                        <button
                            ref={(element) => {
                                if (element) rowRefs.current.set(folder.id, element)

                                return () => {
                                    rowRefs.current.delete(folder.id)
                                }
                            }}
                            type='button'
                            role='treeitem'
                            aria-level={depth + 1}
                            aria-posinset={position}
                            aria-setsize={siblingCount}
                            aria-expanded={hasChildren ? isExpanded : undefined}
                            aria-selected={isSelected}
                            tabIndex={folder.id === tabStopId ? 0 : -1}
                            onFocus={() => setFocusedId(folder.id)}
                            onKeyDown={(event) => handleKeyDown(event, folder.id)}
                            onClick={() => selectFolder(folder.id)}>
                            {folder.name}
                        </button>
                    </SidebarNavItem>
                )
            })}
        </div>
    )
}
