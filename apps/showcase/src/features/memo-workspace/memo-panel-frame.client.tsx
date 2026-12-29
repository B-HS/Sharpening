'use client'

import { X } from 'lucide-react'
import type { FC } from 'react'
import type { MemoLayout } from '@entities/memo/memo-layout'
import { MemoCommentsPanel } from '@features/memo-workspace/memo-comments-panel.client'
import { MemoIconCell } from '@features/memo-workspace/memo-icon-cell.client'
import { MemoPeekPanel } from '@features/memo-workspace/memo-peek-panel.client'
import { useMemoStore } from '@features/memo-workspace/memo-store-context.client'
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from '@shared/ui/drawer'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@shared/ui/sheet'

const PANEL_TEXT = {
    comments: { title: '댓글', description: '이 메모의 줄에 달린 댓글' },
    peek: { title: '옆에서 보기', description: '쓰던 메모를 둔 채 다른 메모를 봅니다' },
} as const

type MemoPanelFrameProps = {
    surface: MemoLayout['panelSurface']
}

export const MemoPanelFrame: FC<MemoPanelFrameProps> = ({ surface }) => {
    const { panel, memos, setPanel } = useMemoStore()

    if (panel === null) return null

    const { title, description } = PANEL_TEXT[panel.kind]
    const peekedMemo = panel.kind === 'peek' ? memos.find((memo) => memo.id === panel.memoId) : undefined
    const content = peekedMemo ? <MemoPeekPanel memo={peekedMemo} /> : <MemoCommentsPanel />

    const handleOpenChange = (isOpen: boolean) => {
        if (!isOpen) setPanel(null)
    }

    if (surface === 'sheet') {
        return (
            <Sheet open onOpenChange={handleOpenChange}>
                <SheetContent>
                    <SheetHeader>
                        <SheetTitle>{title}</SheetTitle>
                        <SheetDescription>{description}</SheetDescription>
                    </SheetHeader>
                    {content}
                </SheetContent>
            </Sheet>
        )
    }

    if (surface === 'drawer') {
        return (
            <Drawer open onOpenChange={handleOpenChange}>
                <DrawerContent>
                    <DrawerHeader>
                        <DrawerTitle>{title}</DrawerTitle>
                        <DrawerDescription>{description}</DrawerDescription>
                    </DrawerHeader>
                    {content}
                </DrawerContent>
            </Drawer>
        )
    }

    return (
        <aside
            aria-label={title}
            data-slot='memo-panel'
            className='flex w-context-panel shrink-0 flex-col border-s border-border bg-background max-md:hidden md:min-h-0'>
            <div data-slot='sub-bar' className='flex h-sub-bar shrink-0 items-stretch border-b border-border'>
                <h2 className='flex min-w-0 flex-1 items-center px-3 text-sm font-semibold'>{title}</h2>
                <MemoIconCell label='옆 칸 닫기' onClick={() => setPanel(null)}>
                    <X />
                </MemoIconCell>
            </div>
            {content}
        </aside>
    )
}
