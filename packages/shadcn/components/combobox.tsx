'use client'

import { useId, useState, type FC, type KeyboardEvent } from 'react'
import { Check, ChevronsUpDown } from 'lucide-react'
import { cn } from '../lib/cn'
import { Button } from './button'
import { Input } from './input'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

export type ComboboxOption = {
    value: string
    label: string
}

export type ComboboxProps = {
    options: readonly ComboboxOption[]
    value: string
    onChange: (value: string) => void
    size?: 'sm' | 'default' | 'lg' | 'bar' | 'bar-sm'
    placeholder?: string
    searchPlaceholder?: string
    ariaLabel?: string
    disabled?: boolean
    className?: string
}

export const Combobox: FC<ComboboxProps> = ({
    options,
    value,
    onChange,
    size = 'default',
    placeholder = '항목 선택',
    searchPlaceholder = '검색...',
    ariaLabel,
    disabled = false,
    className,
}) => {
    const listboxId = useId()
    const [isOpen, setIsOpen] = useState(false)
    const [query, setQuery] = useState('')
    const [activeIndex, setActiveIndex] = useState(0)

    const selected = options.find((option) => option.value === value)
    const filtered = options.filter((option) => option.label.toLowerCase().includes(query.toLowerCase()))
    const safeActiveIndex = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : -1
    const getOptionId = (index: number) => `${listboxId}-option-${index}`

    const handleMoveActiveIndex = (nextIndex: number) => {
        setActiveIndex(nextIndex)
        document.getElementById(getOptionId(nextIndex))?.scrollIntoView({ block: 'nearest' })
    }

    const handleSelectOption = (nextValue: string) => {
        onChange(nextValue)
        setIsOpen(false)
        setQuery('')
        setActiveIndex(0)
    }

    const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'ArrowDown' && filtered.length > 0) {
            event.preventDefault()
            handleMoveActiveIndex((safeActiveIndex + 1) % filtered.length)
            return
        }

        if (event.key === 'ArrowUp' && filtered.length > 0) {
            event.preventDefault()
            handleMoveActiveIndex((safeActiveIndex - 1 + filtered.length) % filtered.length)
            return
        }

        if (event.key === 'Enter' && safeActiveIndex >= 0) {
            const target = filtered[safeActiveIndex]

            if (target) {
                event.preventDefault()
                handleSelectOption(target.value)
            }
            return
        }

        if (event.key === 'Escape') {
            event.preventDefault()
            setIsOpen(false)
        }
    }

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant='outline'
                    size={size}
                    role='combobox'
                    aria-expanded={isOpen}
                    aria-controls={listboxId}
                    aria-label={ariaLabel ?? placeholder}
                    disabled={disabled}
                    data-slot='combobox'
                    className={cn('w-48 justify-between', className)}>
                    <span className={cn('truncate leading-normal', !selected && 'text-muted-foreground')}>{selected?.label ?? placeholder}</span>
                    <ChevronsUpDown className='size-3.5 text-muted-foreground' />
                </Button>
            </PopoverTrigger>
            <PopoverContent align='start' className='w-56 p-0'>
                <Input
                    role='combobox'
                    aria-label={searchPlaceholder}
                    aria-expanded={isOpen}
                    aria-controls={listboxId}
                    aria-autocomplete='list'
                    aria-activedescendant={safeActiveIndex >= 0 ? getOptionId(safeActiveIndex) : undefined}
                    value={query}
                    onChange={(event) => {
                        setQuery(event.target.value)
                        setActiveIndex(0)
                    }}
                    onKeyDown={handleSearchKeyDown}
                    placeholder={searchPlaceholder}
                    className='h-8 rounded-none border-0 border-b border-border px-2.5 text-xs focus-visible:ring-0'
                />
                <div id={listboxId} role='listbox' aria-label={placeholder} className='max-h-48 overflow-y-auto p-1'>
                    {filtered.length === 0 ? (
                        <p className='px-2 py-3 text-center text-2xs text-muted-foreground'>일치하는 항목이 없습니다.</p>
                    ) : (
                        filtered.map((option, index) => {
                            const isSelected = option.value === value
                            const isHighlighted = index === safeActiveIndex

                            return (
                                <button
                                    key={option.value}
                                    id={getOptionId(index)}
                                    type='button'
                                    role='option'
                                    tabIndex={-1}
                                    aria-selected={isSelected}
                                    onMouseEnter={() => setActiveIndex(index)}
                                    onClick={() => handleSelectOption(option.value)}
                                    className={cn(
                                        'flex h-7 w-full items-center justify-between rounded-[var(--sp-radius-control)] px-2 text-start text-xs leading-none transition-colors [&_svg]:block [&_svg]:shrink-0',
                                        isHighlighted ? 'bg-muted text-foreground' : 'hover:bg-muted',
                                    )}>
                                    <span className='truncate leading-normal'>{option.label}</span>
                                    {isSelected && <Check className='size-3 text-signal' />}
                                </button>
                            )
                        })
                    )}
                </div>
            </PopoverContent>
        </Popover>
    )
}
