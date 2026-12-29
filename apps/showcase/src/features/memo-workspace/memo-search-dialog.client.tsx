'use client'

import { FileText, Search } from 'lucide-react'
import { useId, useState, type FC, type KeyboardEvent } from 'react'
import { MEMO_FOLDERS } from '@entities/memo/memo.constant'
import { readMemoTitle, searchMemos } from '@entities/memo/memo-search'
import { MemoHighlightText } from '@features/memo-workspace/memo-highlight-text'
import { useMemoStore } from '@features/memo-workspace/memo-store-context.client'
import { MemoTime } from '@features/memo-workspace/memo-time'
import { cn } from '@shared/lib/cn'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@shared/ui/dialog'
import { Kbd } from '@shared/ui/kbd'

const SEARCH_LABEL = '메모 찾기'

export const MemoSearchDialog: FC = () => {
    const listboxId = useId()
    const [query, setQuery] = useState('')
    const [activeIndex, setActiveIndex] = useState(0)

    const { memos, isSearchOpen, setSearchOpen, openMemo } = useMemoStore()
    const results = searchMemos(memos, query)
    const safeIndex = Math.min(activeIndex, results.length - 1)
    const activeMemo = results[safeIndex]?.memo

    const readOptionId = (memoId: string) => `${listboxId}-${memoId}`

    const handleOpenChange = (isOpen: boolean) => {
        setQuery('')
        setActiveIndex(0)
        setSearchOpen(isOpen)
    }

    const handleSelect = (memoId: string) => {
        openMemo(memoId)
        handleOpenChange(false)
    }

    const moveActive = (step: number) => {
        const nextIndex = (safeIndex + step + results.length) % results.length

        setActiveIndex(nextIndex)
        document.getElementById(readOptionId(results[nextIndex].memo.id))?.scrollIntoView({ block: 'nearest' })
    }

    const handleKeyDown = (event: KeyboardEvent) => {
        if (event.nativeEvent.isComposing || !activeMemo) return

        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            moveActive(event.key === 'ArrowDown' ? 1 : -1)
        }

        if (event.key === 'Enter') {
            event.preventDefault()
            handleSelect(activeMemo.id)
        }
    }

    return (
        <Dialog open={isSearchOpen} onOpenChange={handleOpenChange}>
            <DialogContent hasCloseButton={false} className='max-w-2xl'>
                <DialogTitle className='sr-only'>{SEARCH_LABEL}</DialogTitle>
                <DialogDescription className='sr-only'>제목과 본문에서 찾습니다. 위아래 화살표로 고르고 Enter 로 엽니다.</DialogDescription>
                <div className='flex h-sub-bar shrink-0 items-center gap-2 border-b border-border px-3 focus-within:border-ring'>
                    <Search aria-hidden='true' className='block size-3.5 shrink-0 text-muted-foreground' />
                    <input
                        role='combobox'
                        aria-expanded='true'
                        aria-controls={listboxId}
                        aria-activedescendant={activeMemo ? readOptionId(activeMemo.id) : undefined}
                        aria-label={SEARCH_LABEL}
                        autoComplete='off'
                        value={query}
                        placeholder='제목과 본문에서 찾기'
                        onChange={(event) => {
                            setQuery(event.target.value)
                            setActiveIndex(0)
                        }}
                        onKeyDown={handleKeyDown}
                        className='h-full min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground'
                    />
                    <Kbd>ESC</Kbd>
                </div>
                <div role='status' className='flex h-8 shrink-0 items-center border-b border-border bg-muted/30 px-3 text-2xs text-muted-foreground'>
                    <span>
                        찾은 메모 <span className='font-mono text-foreground tabular-nums'>{results.length}</span>개
                    </span>
                </div>
                <div id={listboxId} role='listbox' aria-label='찾은 메모' tabIndex={-1} className='h-84 max-h-[60dvh] overflow-y-auto outline-none'>
                    {results.length === 0 && (
                        <p className='py-10 text-center text-xs text-muted-foreground'>찾은 메모가 없습니다. 다른 낱말로 찾아 보세요.</p>
                    )}
                    {results.map(({ memo, snippet }, index) => (
                        <div
                            key={memo.id}
                            id={readOptionId(memo.id)}
                            role='option'
                            aria-selected={index === safeIndex}
                            onPointerMove={() => setActiveIndex(index)}
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => handleSelect(memo.id)}
                            className={cn(
                                'flex h-14 cursor-default items-center gap-2.5 border-b border-border px-3 text-xs select-none',
                                index === safeIndex && 'bg-muted',
                            )}>
                            <FileText aria-hidden='true' className='block size-4 shrink-0 text-muted-foreground' />
                            <span className='flex min-w-0 flex-1 flex-col gap-0.5'>
                                <span className='flex items-center gap-2'>
                                    <span className='truncate leading-normal font-medium'>
                                        <MemoHighlightText text={readMemoTitle(memo)} query={query} />
                                    </span>
                                    <span className='min-w-0 flex-1 truncate text-2xs leading-normal text-muted-foreground'>
                                        {MEMO_FOLDERS.find((folder) => folder.id === memo.folderId)?.name}
                                    </span>
                                    <MemoTime label={memo.editedLabel} />
                                </span>
                                <span className='truncate text-2xs leading-normal text-muted-foreground'>
                                    <MemoHighlightText text={snippet} query={query} />
                                </span>
                            </span>
                        </div>
                    ))}
                </div>
                <div className='flex h-9 shrink-0 items-center gap-4 border-t border-border bg-muted/35 px-3 text-2xs text-muted-foreground pointer-coarse:hidden'>
                    <span className='flex items-center gap-1.5'>
                        <Kbd>↑↓</Kbd>고르기
                    </span>
                    <span className='flex items-center gap-1.5'>
                        <Kbd>Enter</Kbd>열기
                    </span>
                </div>
            </DialogContent>
        </Dialog>
    )
}
