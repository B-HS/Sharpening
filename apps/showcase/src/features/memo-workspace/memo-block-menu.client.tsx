'use client'

import type { FC } from 'react'
import type { MemoBlockKind } from '@entities/memo/memo.type'
import type { listMemoSlashKinds } from '@entities/memo/memo-block'
import { MEMO_BLOCK_KIND_ICON } from '@features/memo-workspace/memo-block-kind-icon.constant'
import { cn } from '@shared/lib/cn'
import { Popover, PopoverContent, PopoverTrigger } from '@shared/ui/popover'

type MemoBlockMenuProps = {
    listboxId: string
    kinds: ReturnType<typeof listMemoSlashKinds>
    activeIndex: number
    onActiveIndexChange: (index: number) => void
    onSelect: (kind: MemoBlockKind) => void
    onDismiss: () => void
}

export const MemoBlockMenu: FC<MemoBlockMenuProps> = ({ listboxId, kinds, activeIndex, onActiveIndexChange, onSelect, onDismiss }) => (
    <Popover open onOpenChange={(isOpen) => !isOpen && onDismiss()}>
        <PopoverTrigger asChild>
            <span aria-hidden='true' className='pointer-events-none absolute inset-s-0 bottom-0 size-0' />
        </PopoverTrigger>
        <PopoverContent
            align='start'
            role='presentation'
            onOpenAutoFocus={(event) => event.preventDefault()}
            onCloseAutoFocus={(event) => event.preventDefault()}
            className='w-56 p-1'>
            <div id={listboxId} role='listbox' aria-label='블록 넣기'>
                {kinds.map(({ kind, label, mark }, index) => {
                    const Icon = MEMO_BLOCK_KIND_ICON[kind]

                    return (
                        <div
                            key={kind}
                            id={`${listboxId}-${kind}`}
                            role='option'
                            aria-selected={index === activeIndex}
                            onPointerMove={() => onActiveIndexChange(index)}
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => onSelect(kind)}
                            className={cn(
                                'flex h-7 cursor-default items-center gap-2 rounded-[var(--sp-radius-control)] px-2 text-xs leading-none select-none',
                                index === activeIndex && 'bg-muted',
                            )}>
                            <Icon aria-hidden='true' className='block size-3.5 text-muted-foreground' />
                            {label}
                            <span aria-hidden='true' className='ms-auto font-mono text-3xs tracking-widest text-muted-foreground'>
                                {mark}
                            </span>
                        </div>
                    )
                })}
            </div>
        </PopoverContent>
    </Popover>
)
