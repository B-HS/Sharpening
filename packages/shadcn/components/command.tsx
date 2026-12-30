'use client'

import { useId, useState, type FC, type KeyboardEvent } from 'react'
import { Search } from 'lucide-react'
import { OVERLAY_TRACK_CLASS_NAME } from '../internal/overlay-track'
import { cn } from '../lib/cn'
import type { SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'
import { Kbd } from './kbd'
import { VirtualScroll } from './virtual-scroll'

const DEFAULT_LABELS: SharpeningLabels['command'] = {
    placeholder: '명령어 또는 화면 검색...',
    list: '명령 목록',
    emptyMessage: '검색 결과가 없습니다.',
}

export type CommandItemEntry = {
    id: string
    group: string
    label: string
    shortcut?: string
    onSelect: () => void
}

export type CommandProps = {
    items: readonly CommandItemEntry[]
    placeholder?: string
    onEscape?: () => void
    labels?: Partial<SharpeningLabels['command']>
    className?: string
}

export const Command: FC<CommandProps> = ({ items, placeholder, onEscape, labels, className }) => {
    const listboxId = useId()
    const [query, setQuery] = useState('')
    const [activeIndex, setActiveIndex] = useState(0)
    const text = useLabels('command', DEFAULT_LABELS, labels, { placeholder })

    const filtered = items.filter(
        (item) => item.label.toLowerCase().includes(query.toLowerCase()) || item.group.toLowerCase().includes(query.toLowerCase()),
    )
    const groups = Array.from(new Set(filtered.map((item) => item.group)))
    const safeActiveIndex = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : -1
    const activeItem = safeActiveIndex >= 0 ? filtered[safeActiveIndex] : undefined

    const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'ArrowDown' && filtered.length > 0) {
            event.preventDefault()
            setActiveIndex((safeActiveIndex + 1) % filtered.length)
            return
        }

        if (event.key === 'ArrowUp' && filtered.length > 0) {
            event.preventDefault()
            setActiveIndex((safeActiveIndex - 1 + filtered.length) % filtered.length)
            return
        }

        if (event.key === 'Enter' && activeItem) {
            event.preventDefault()
            activeItem.onSelect()
            return
        }

        if (event.key === 'Escape') {
            event.preventDefault()

            if (query) {
                setQuery('')
                setActiveIndex(0)
                return
            }

            onEscape?.()
        }
    }

    return (
        <div data-slot='command' className={cn('flex flex-col rounded-none border border-border bg-popover text-popover-foreground', className)}>
            <div className='flex h-9 items-center gap-2 border-b border-border px-3 focus-within:border-ring'>
                <Search className='size-3.5 text-muted-foreground' aria-hidden='true' />
                <input
                    role='combobox'
                    aria-expanded='true'
                    aria-controls={listboxId}
                    aria-activedescendant={activeItem ? `${listboxId}-${activeItem.id}` : undefined}
                    aria-label={text.placeholder}
                    value={query}
                    onChange={(event) => {
                        setQuery(event.target.value)
                        setActiveIndex(0)
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder={text.placeholder}
                    className='w-full bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground'
                />
                <Kbd>ESC</Kbd>
            </div>
            <VirtualScroll className={cn('isolate', OVERLAY_TRACK_CLASS_NAME)} viewportClassName='relative max-h-64'>
                <div id={listboxId} role='listbox' aria-label={text.list} className='p-1'>
                    {groups.length === 0 ? (
                        <p className='py-6 text-center text-2xs text-muted-foreground'>{text.emptyMessage}</p>
                    ) : (
                        groups.map((group) => (
                            <div key={group} role='group' aria-label={group} className='mb-1 last:mb-0'>
                                <p className='px-2 py-1 text-3xs font-medium tracking-[0.12em] text-muted-foreground uppercase'>{group}</p>
                                {filtered
                                    .filter((item) => item.group === group)
                                    .map((item) => {
                                        const isFocused = activeItem?.id === item.id
                                        const itemIndex = filtered.findIndex((candidate) => candidate.id === item.id)

                                        return (
                                            <button
                                                key={item.id}
                                                id={`${listboxId}-${item.id}`}
                                                type='button'
                                                role='option'
                                                aria-selected={isFocused}
                                                onMouseEnter={() => setActiveIndex(itemIndex)}
                                                onClick={item.onSelect}
                                                className={cn(
                                                    'flex h-7 w-full items-center justify-between rounded-[var(--sp-radius-control)] px-2 text-start text-xs leading-none transition-colors',
                                                    isFocused ? 'bg-muted text-foreground' : 'hover:bg-muted',
                                                )}>
                                                <span>{item.label}</span>
                                                {item.shortcut && <Kbd>{item.shortcut}</Kbd>}
                                            </button>
                                        )
                                    })}
                            </div>
                        ))
                    )}
                </div>
            </VirtualScroll>
        </div>
    )
}
