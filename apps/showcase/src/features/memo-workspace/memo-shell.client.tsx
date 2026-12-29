'use client'

import { useEffect, useState, type FC } from 'react'
import { MEMO_AUTHOR } from '@entities/memo/memo.constant'
import { MemoEditorPane } from '@features/memo-workspace/memo-editor-pane.client'
import { MemoHistoryDocument } from '@features/memo-workspace/memo-history-document.client'
import { MemoHistoryList } from '@features/memo-workspace/memo-history-list.client'
import { MemoListPane } from '@features/memo-workspace/memo-list-pane.client'
import { MemoNav } from '@features/memo-workspace/memo-nav.client'
import { MemoPanelFrame } from '@features/memo-workspace/memo-panel-frame.client'
import { MemoSearchDialog } from '@features/memo-workspace/memo-search-dialog.client'
import { useMemoStore } from '@features/memo-workspace/memo-store-context.client'
import { useMemoLayout } from '@features/memo-workspace/use-memo-layout.client'
import { cn } from '@shared/lib/cn'
import { GoToTopRail } from '@shared/ui/go-to-top'
import { Sidebar } from '@shared/ui/sidebar'

const BRAND = '메모'
const COLUMN_CLASS = 'min-w-0 flex-1 md:min-h-0'

export const MemoShell: FC = () => {
    const [railChoice, setRailChoice] = useState<{ isRail: boolean; isCollapsed: boolean } | null>(null)

    const { panel, revisionId, stage, isSearchOpen, setSearchOpen } = useMemoStore()
    const { isRail, hasList, panelSurface } = useMemoLayout(panel !== null)
    const isCollapsed = railChoice?.isRail === isRail ? railChoice.isCollapsed : isRail
    const isReading = stage === 'memo'
    const isHistoryOpen = revisionId !== null

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault()
                setSearchOpen(!isSearchOpen)
            }
        }

        window.addEventListener('keydown', handleKeyDown)

        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [isSearchOpen, setSearchOpen])

    return (
        <div data-slot='memo-shell' className='flex min-h-0 flex-1 md:h-[calc(100dvh-var(--sp-dim-header-height))] md:flex-none md:overflow-hidden'>
            <h1 className='sr-only'>메모 작업 공간</h1>
            <Sidebar
                isCollapsed={isCollapsed}
                onToggle={() => setRailChoice({ isRail, isCollapsed: !isCollapsed })}
                hasKeyboardShortcut
                brand={BRAND}
                footer={
                    <span className={cn('truncate px-3 text-2xs leading-normal text-muted-foreground', isCollapsed && 'sr-only')}>{MEMO_AUTHOR}</span>
                }>
                <MemoNav isCollapsed={isCollapsed} />
            </Sidebar>
            <div className='flex min-w-0 flex-1 flex-col'>
                <div className='flex min-w-0 flex-1 md:min-h-0'>
                    <section
                        aria-label='폴더 고르기'
                        className={cn(
                            'min-w-0 flex-1 flex-col bg-sidebar text-sidebar-foreground md:hidden',
                            stage === 'folders' ? 'flex' : 'hidden',
                        )}>
                        <div data-slot='sub-bar' className='flex h-sub-bar shrink-0 items-center border-b border-sidebar-border px-3'>
                            <h2 className='text-sm leading-normal font-semibold'>{BRAND}</h2>
                        </div>
                        <MemoNav />
                    </section>
                    <div
                        data-slot='memo-list-column'
                        className={cn(
                            COLUMN_CLASS,
                            stage === 'list' ? 'flex' : 'hidden',
                            hasList || !isReading ? 'md:flex' : 'md:hidden',
                            hasList && 'md:w-context-panel md:flex-none md:border-e md:border-border',
                        )}>
                        {isHistoryOpen ? <MemoHistoryList /> : <MemoListPane />}
                    </div>
                    <div
                        data-slot='memo-body-column'
                        className={cn(COLUMN_CLASS, isReading ? 'flex' : 'hidden', hasList || isReading ? 'md:flex' : 'md:hidden')}>
                        {isHistoryOpen ? <MemoHistoryDocument hasListButton={!hasList} /> : <MemoEditorPane hasListButton={!hasList} />}
                    </div>
                    <MemoPanelFrame surface={panelSurface} />
                </div>
                <GoToTopRail className='md:hidden' />
            </div>
            <MemoSearchDialog />
        </div>
    )
}
