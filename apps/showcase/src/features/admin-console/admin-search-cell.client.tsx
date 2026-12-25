'use client'

import { Search, X } from 'lucide-react'
import { useRef, type FC } from 'react'
import { Button } from '@shared/ui/button'
import { Input } from '@shared/ui/input'

type AdminSearchCellProps = {
    label: string
    placeholder: string
    value: string
    onValueChange: (next: string) => void
}

export const AdminSearchCell: FC<AdminSearchCellProps> = ({ label, placeholder, value, onValueChange }) => {
    const inputRef = useRef<HTMLInputElement>(null)

    const handleClear = () => {
        onValueChange('')
        inputRef.current?.focus()
    }

    return (
        <div className='relative flex min-w-0 flex-1 items-stretch border-e border-border lg:max-w-bar-cell'>
            <Search aria-hidden='true' className='pointer-events-none absolute inset-s-3 inset-y-0 my-auto block size-3.5 text-muted-foreground' />
            <Input
                ref={inputRef}
                type='text'
                role='searchbox'
                value={value}
                onChange={(event) => onValueChange(event.target.value)}
                aria-label={label}
                placeholder={placeholder}
                autoComplete='off'
                className='h-full rounded-none border-0 ps-8 pe-2 focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset'
            />
            {value !== '' && (
                <Button
                    type='button'
                    variant='ghost'
                    size='bar-icon'
                    aria-label='검색어 지우기'
                    onClick={handleClear}
                    className='w-8 text-muted-foreground'>
                    <X />
                </Button>
            )}
        </div>
    )
}
