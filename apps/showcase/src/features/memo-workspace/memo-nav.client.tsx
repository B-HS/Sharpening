'use client'

import { FileText, Search } from 'lucide-react'
import type { FC } from 'react'
import { MEMO_ALL_FOLDER_ID } from '@entities/memo/memo.constant'
import { MemoFolderTree } from '@features/memo-workspace/memo-folder-tree.client'
import { useMemoStore } from '@features/memo-workspace/memo-store-context.client'
import { Kbd } from '@shared/ui/kbd'
import { SidebarNavItem } from '@shared/ui/sidebar'

const ROW_CLASS = 'w-full text-start outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset'

type MemoNavProps = {
    isCollapsed?: boolean
}

export const MemoNav: FC<MemoNavProps> = ({ isCollapsed = false }) => {
    const { memos, folderId, selectFolder, setSearchOpen } = useMemoStore()

    return (
        <>
            <div className='flex flex-col border-b border-sidebar-border'>
                <SidebarNavItem
                    asChild
                    isCollapsed={isCollapsed}
                    icon={<Search />}
                    trailing={<Kbd className='pointer-coarse:hidden'>Ctrl+K</Kbd>}
                    className={ROW_CLASS}>
                    <button type='button' aria-label='찾기' onClick={() => setSearchOpen(true)}>
                        찾기
                    </button>
                </SidebarNavItem>
                <SidebarNavItem
                    asChild
                    isActive={folderId === MEMO_ALL_FOLDER_ID}
                    isCollapsed={isCollapsed}
                    icon={<FileText />}
                    trailing={memos.length}
                    className={ROW_CLASS}>
                    <button type='button' onClick={() => selectFolder(MEMO_ALL_FOLDER_ID)}>
                        모든 메모
                    </button>
                </SidebarNavItem>
            </div>
            {!isCollapsed && (
                <>
                    <p aria-hidden='true' className='flex h-7 shrink-0 items-center px-3 text-2xs font-medium text-muted-foreground'>
                        폴더
                    </p>
                    <MemoFolderTree />
                </>
            )}
        </>
    )
}
