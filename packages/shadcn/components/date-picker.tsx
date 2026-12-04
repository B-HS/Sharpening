'use client'

import { useState, type FC } from 'react'
import { Calendar as CalendarIcon } from 'lucide-react'
import { cn } from '../lib/cn'
import { Button } from './button'
import { Calendar } from './calendar'
import { Popover, PopoverContent, PopoverTrigger } from './popover'

export type DatePickerProps = {
    value?: Date
    onChange?: (date: Date) => void
    size?: 'sm' | 'default' | 'lg' | 'bar' | 'bar-sm'
    placeholder?: string
    id?: string
    ariaLabel?: string
    disabled?: boolean
    className?: string
}

export const DatePicker: FC<DatePickerProps> = ({
    value,
    onChange,
    size = 'default',
    placeholder = '날짜 선택',
    id,
    ariaLabel,
    disabled = false,
    className,
}) => {
    const [isOpen, setIsOpen] = useState(false)

    const formatted = value
        ? `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`
        : placeholder

    const handleSelectDate = (date: Date) => {
        onChange?.(date)
        setIsOpen(false)
    }

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button
                    id={id}
                    variant='outline'
                    size={size}
                    disabled={disabled}
                    aria-label={ariaLabel ? `${ariaLabel}, ${formatted}` : undefined}
                    data-slot='date-picker'
                    className={cn('justify-start', className)}>
                    <CalendarIcon className='size-3.5 text-muted-foreground' />
                    <span className={cn('leading-none', value ? 'font-mono tabular-nums' : 'text-muted-foreground')}>{formatted}</span>
                </Button>
            </PopoverTrigger>
            <PopoverContent align='start' className='w-auto p-0'>
                <Calendar selected={value} onSelect={handleSelectDate} className='border-0' />
            </PopoverContent>
        </Popover>
    )
}
