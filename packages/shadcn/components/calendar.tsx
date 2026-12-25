'use client'

import { useEffect, useRef, useState, useSyncExternalStore, type FC, type KeyboardEvent } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { COARSE_POINTER_TOUCH_TARGET } from '../internal/touch-target'
import { cn } from '../lib/cn'
import { formatLabel, formatLabelParts, type SharpeningLabels } from '../lib/labels'
import { useLabels, useSharpeningLocale } from '../lib/locale'

const DEFAULT_LABELS: SharpeningLabels['calendar'] = {
    previousMonth: '이전 달',
    nextMonth: '다음 달',
    heading: '{year}.{month}',
    grid: '{yearMonth} 달력',
}
const DAYS_PER_WEEK = 7
const MONTHS_PER_YEAR = 12
const SERVER_RENDER_MONTH = { year: 2026, month: 11 } as const
const DAY_OFFSET_BY_KEY: Partial<Record<string, number>> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -DAYS_PER_WEEK, ArrowDown: DAYS_PER_WEEK }
const MONTH_OFFSET_BY_KEY: Partial<Record<string, number>> = { PageUp: -1, PageDown: 1 }

export type CalendarProps = {
    selected?: Date
    defaultMonth?: Date
    onSelect?: (date: Date) => void
    hasTodayMark?: boolean
    isDateDisabled?: (date: Date) => boolean
    labels?: Partial<SharpeningLabels['calendar']>
    className?: string
}

const subscribeToCurrentMonth = () => () => undefined

const readCurrentMonthKey = () => {
    const now = new Date()
    return `${now.getFullYear()}-${now.getMonth()}`
}

const readServerMonthKey = () => `${SERVER_RENDER_MONTH.year}-${SERVER_RENDER_MONTH.month}`

const readTodayKey = () => `${readCurrentMonthKey()}-${new Date().getDate()}`

const readUnknownTodayKey = () => ''

const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate()

const isInMonth = (date: Date | null | undefined, year: number, month: number) => date?.getFullYear() === year && date.getMonth() === month

const resolveKeyboardTarget = (key: string, year: number, month: number, day: number) => {
    const dayOffset = DAY_OFFSET_BY_KEY[key]

    if (dayOffset !== undefined) {
        return new Date(year, month, day + dayOffset)
    }

    const monthOffset = MONTH_OFFSET_BY_KEY[key]

    if (monthOffset !== undefined) {
        return new Date(year, month + monthOffset, Math.min(day, getDaysInMonth(year, month + monthOffset)))
    }

    const weekday = new Date(year, month, day).getDay()

    if (key === 'Home') {
        return new Date(year, month, day - weekday)
    }

    if (key === 'End') {
        return new Date(year, month, day + DAYS_PER_WEEK - 1 - weekday)
    }

    return null
}

export const Calendar: FC<CalendarProps> = ({ selected, defaultMonth, onSelect, hasTodayMark = false, isDateDisabled, labels, className }) => {
    const gridRef = useRef<HTMLDivElement>(null)
    const shouldFocusTargetRef = useRef(false)

    const [monthNav, setMonthNav] = useState({ anchorKey: '', delta: 0 })
    const [focusTarget, setFocusTarget] = useState<Date | null>(null)

    const locale = useSharpeningLocale()
    const text = useLabels('calendar', DEFAULT_LABELS, labels)
    const currentMonthKey = useSyncExternalStore(subscribeToCurrentMonth, readCurrentMonthKey, readServerMonthKey)
    const todayKey = useSyncExternalStore(subscribeToCurrentMonth, hasTodayMark ? readTodayKey : readUnknownTodayKey, readUnknownTodayKey)
    const anchorDate = [selected, defaultMonth].find((date) => date && !Number.isNaN(date.getTime()))
    const [currentYear, currentMonth] = currentMonthKey.split('-').map(Number)
    const baseYear = anchorDate?.getFullYear() ?? currentYear ?? SERVER_RENDER_MONTH.year
    const baseMonth = anchorDate?.getMonth() ?? currentMonth ?? SERVER_RENDER_MONTH.month
    const anchorKey = `${baseYear}-${baseMonth}`
    const activeDelta = monthNav.anchorKey === anchorKey ? monthNav.delta : 0

    const viewDate = new Date(baseYear, baseMonth + activeDelta, 1)
    const viewYear = viewDate.getFullYear()
    const viewMonth = viewDate.getMonth()
    const viewKey = `${viewYear}-${viewMonth}`

    const firstDay = viewDate.getDay()
    const daysInMonth = getDaysInMonth(viewYear, viewMonth)
    const weekCount = Math.ceil((firstDay + daysInMonth) / DAYS_PER_WEEK)
    const cells = Array.from({ length: weekCount * DAYS_PER_WEEK }, (_, slot) => {
        const day = slot - firstDay + 1
        return day >= 1 && day <= daysInMonth ? day : null
    })
    const weeks = Array.from({ length: weekCount }, (_, weekIndex) => cells.slice(weekIndex * DAYS_PER_WEEK, (weekIndex + 1) * DAYS_PER_WEEK))

    const weekdayFormat = new Intl.DateTimeFormat(locale, { weekday: 'short' })
    const dayFormat = new Intl.DateTimeFormat(locale, { dateStyle: 'long' })
    const weekdays = Array.from({ length: DAYS_PER_WEEK }, (_, weekday) =>
        weekdayFormat.format(new Date(viewYear, viewMonth, weekday - firstDay + 1)),
    )
    const monthValues = {
        year: viewYear,
        month: String(viewMonth + 1).padStart(2, '0'),
        yearMonth: new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long' }).format(viewDate),
    }

    const isToday = (day: number) => `${viewKey}-${day}` === todayKey

    const resolveTabStopDay = () => {
        if (focusTarget && isInMonth(focusTarget, viewYear, viewMonth)) {
            return focusTarget.getDate()
        }

        if (selected && isInMonth(selected, viewYear, viewMonth)) {
            return selected.getDate()
        }

        return cells.find((day) => day !== null && isToday(day)) ?? 1
    }

    const tabStopDay = resolveTabStopDay()

    const handleMoveMonth = (step: number) => {
        setMonthNav({ anchorKey, delta: activeDelta + step })
    }

    const handleDayKeyDown = (event: KeyboardEvent<HTMLButtonElement>, day: number) => {
        const target = resolveKeyboardTarget(event.key, viewYear, viewMonth, day)

        if (!target) {
            return
        }

        event.preventDefault()
        const monthStep = (target.getFullYear() - viewYear) * MONTHS_PER_YEAR + target.getMonth() - viewMonth

        if (monthStep !== 0) {
            handleMoveMonth(monthStep)
        }

        shouldFocusTargetRef.current = true
        setFocusTarget(target)
    }

    useEffect(() => {
        if (!shouldFocusTargetRef.current) {
            return
        }

        shouldFocusTargetRef.current = false
        gridRef.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus()
    }, [focusTarget, viewKey])

    return (
        <div data-slot='calendar' className={cn('w-64 rounded-none border border-border bg-card p-3', className)}>
            <div className='mb-2 flex items-center justify-between'>
                <button
                    type='button'
                    onClick={() => handleMoveMonth(-1)}
                    aria-label={text.previousMonth}
                    className={`relative inline-flex size-6 items-center justify-center rounded-[var(--sp-radius-control)] border border-border outline-none hover:bg-muted focus-visible:border-ring ${COARSE_POINTER_TOUCH_TARGET}`}>
                    <ChevronLeft className='size-3.5' />
                </button>
                <span className='text-xs font-semibold tabular-nums'>{formatLabelParts(text.heading, monthValues)}</span>
                <button
                    type='button'
                    onClick={() => handleMoveMonth(1)}
                    aria-label={text.nextMonth}
                    className={`relative inline-flex size-6 items-center justify-center rounded-[var(--sp-radius-control)] border border-border outline-none hover:bg-muted focus-visible:border-ring ${COARSE_POINTER_TOUCH_TARGET}`}>
                    <ChevronRight className='size-3.5' />
                </button>
            </div>
            <div ref={gridRef} role='grid' aria-label={formatLabel(text.grid, monthValues)} className='flex flex-col gap-px text-center'>
                <div role='row' className='grid grid-cols-7 gap-px'>
                    {weekdays.map((weekday, weekdayIndex) => (
                        <span key={`weekday-${weekdayIndex}`} role='columnheader' className='py-1 text-3xs font-medium text-muted-foreground'>
                            {weekday}
                        </span>
                    ))}
                </div>
                {weeks.map((week, weekIndex) => (
                    <div key={`${viewKey}-week-${weekIndex}`} role='row' className='grid grid-cols-7 gap-px'>
                        {week.map((day, weekdayIndex) => {
                            if (day === null) {
                                return <span key={`${viewKey}-blank-${weekIndex}-${weekdayIndex}`} role='gridcell' className='h-7' />
                            }

                            const isSelected = isInMonth(selected, viewYear, viewMonth) && selected?.getDate() === day
                            const isMarkedToday = isToday(day)
                            const isDisabled = isDateDisabled?.(new Date(viewYear, viewMonth, day)) ?? false

                            return (
                                <button
                                    key={`${viewKey}-${day}`}
                                    type='button'
                                    role='gridcell'
                                    tabIndex={day === tabStopDay ? 0 : -1}
                                    aria-selected={isSelected}
                                    aria-current={isMarkedToday ? 'date' : undefined}
                                    aria-disabled={isDisabled ? true : undefined}
                                    aria-label={dayFormat.format(new Date(viewYear, viewMonth, day))}
                                    onClick={isDisabled ? undefined : () => onSelect?.(new Date(viewYear, viewMonth, day))}
                                    onKeyDown={(event) => handleDayKeyDown(event, day)}
                                    className={cn(
                                        'h-7 rounded-[var(--sp-radius-control)] text-2xs font-medium tabular-nums transition-colors focus-visible:-outline-offset-1',
                                        isSelected ? 'bg-primary text-primary-foreground' : 'text-foreground',
                                        !isSelected && !isDisabled && 'hover:bg-muted',
                                        isMarkedToday && 'font-semibold',
                                        isMarkedToday && !isSelected && 'border border-border outline-none focus-visible:border-ring',
                                    )}>
                                    {isDisabled && !isSelected ? <span className='opacity-40'>{day}</span> : day}
                                </button>
                            )
                        })}
                    </div>
                ))}
            </div>
        </div>
    )
}
