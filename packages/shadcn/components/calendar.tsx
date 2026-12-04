'use client'

import { useState, type FC } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { COARSE_POINTER_TOUCH_TARGET } from '../internal/touch-target'
import { cn } from '../lib/cn'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const
const DEFAULT_ANCHOR_YEAR = 2026
const DEFAULT_ANCHOR_MONTH = 11

export type CalendarProps = {
    selected?: Date
    defaultMonth?: Date
    onSelect?: (date: Date) => void
    className?: string
}

export const Calendar: FC<CalendarProps> = ({ selected, defaultMonth, onSelect, className }) => {
    const anchorDate = selected ?? defaultMonth
    const baseYear = anchorDate ? anchorDate.getFullYear() : DEFAULT_ANCHOR_YEAR
    const baseMonth = anchorDate ? anchorDate.getMonth() : DEFAULT_ANCHOR_MONTH
    const anchorKey = `${baseYear}-${baseMonth}`

    const [monthNav, setMonthNav] = useState({ anchorKey, delta: 0 })
    const activeDelta = monthNav.anchorKey === anchorKey ? monthNav.delta : 0

    const viewDate = new Date(baseYear, baseMonth + activeDelta, 1)
    const viewYear = viewDate.getFullYear()
    const viewMonth = viewDate.getMonth()

    const firstDay = new Date(viewYear, viewMonth, 1).getDay()
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
    const leadingBlanks = Array.from({ length: firstDay }, (_, slot) => `blank-${viewYear}-${viewMonth}-${slot}`)
    const dayNumbers = Array.from({ length: daysInMonth }, (_, index) => index + 1)

    const handleMoveMonth = (step: number) => {
        setMonthNav({ anchorKey, delta: activeDelta + step })
    }

    return (
        <div data-slot='calendar' className={cn('w-64 rounded-none border border-border bg-card p-3', className)}>
            <div className='mb-2 flex items-center justify-between'>
                <button
                    type='button'
                    onClick={() => handleMoveMonth(-1)}
                    aria-label='이전 달'
                    className={`relative inline-flex size-6 items-center justify-center rounded-[var(--sp-radius-control)] border border-border outline-none hover:bg-muted focus-visible:border-ring ${COARSE_POINTER_TOUCH_TARGET}`}>
                    <ChevronLeft className='size-3.5' />
                </button>
                <span className='text-xs font-semibold tabular-nums'>
                    {viewYear}.{String(viewMonth + 1).padStart(2, '0')}
                </span>
                <button
                    type='button'
                    onClick={() => handleMoveMonth(1)}
                    aria-label='다음 달'
                    className={`relative inline-flex size-6 items-center justify-center rounded-[var(--sp-radius-control)] border border-border outline-none hover:bg-muted focus-visible:border-ring ${COARSE_POINTER_TOUCH_TARGET}`}>
                    <ChevronRight className='size-3.5' />
                </button>
            </div>
            <div role='grid' aria-label={`${viewYear}년 ${viewMonth + 1}월 달력`} className='grid grid-cols-7 gap-px text-center'>
                {WEEKDAYS.map((weekday) => (
                    <span key={weekday} role='columnheader' className='py-1 text-3xs font-medium text-muted-foreground'>
                        {weekday}
                    </span>
                ))}
                {leadingBlanks.map((blankKey) => (
                    <span key={blankKey} aria-hidden='true' className='h-7' />
                ))}
                {dayNumbers.map((day) => {
                    const isSelected = selected?.getFullYear() === viewYear && selected?.getMonth() === viewMonth && selected?.getDate() === day

                    return (
                        <button
                            key={`${viewYear}-${viewMonth}-${day}`}
                            type='button'
                            role='gridcell'
                            aria-selected={isSelected}
                            aria-label={`${viewYear}년 ${viewMonth + 1}월 ${day}일`}
                            onClick={() => onSelect?.(new Date(viewYear, viewMonth, day))}
                            className={cn(
                                'h-7 rounded-[var(--sp-radius-control)] text-2xs font-medium tabular-nums transition-colors',
                                isSelected ? 'bg-primary text-primary-foreground' : 'text-foreground hover:bg-muted',
                            )}>
                            {day}
                        </button>
                    )
                })}
            </div>
        </div>
    )
}
