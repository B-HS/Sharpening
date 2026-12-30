'use client'

import {
    useId,
    useRef,
    useState,
    type ChangeEvent,
    type ComponentProps,
    type FC,
    type FocusEvent,
    type KeyboardEvent,
    type MouseEvent,
    type Ref,
} from 'react'
import { flushSync } from 'react-dom'
import { Calendar as CalendarIcon } from 'lucide-react'
import { OVERLAY_TRACK_CLASS_NAME } from '../internal/overlay-track'
import { cn } from '../lib/cn'
import { formatDate, parseDate, type DateFormat } from '../lib/date'
import { formatLabel, type SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'
import { Button } from './button'
import { Calendar } from './calendar'
import { FieldError } from './field'
import { Input } from './input'
import { Popover, PopoverContent, PopoverTrigger } from './popover'
import { VirtualScroll } from './virtual-scroll'

const DEFAULT_LABELS: SharpeningLabels['datePicker'] = {
    placeholder: '날짜 선택',
    dateInput: '날짜 직접 입력',
    invalidDateMessage: '{format} 형식의 올바른 날짜를 입력하세요.',
    unavailableDateMessage: '고를 수 없는 날짜입니다.',
}
const FORM_DATE_FORMAT = 'YYYY-MM-DD'
const TAB_STOP_DAY_SELECTOR = '[role="gridcell"][tabindex="0"]'
const COMPOSITION_KEY_CODE = 229

type DateDraft = { text: string; isChecked: boolean }

export type DatePickerProps = {
    value?: Date
    onChange?: (date: Date) => void
    onClear?: () => void
    size?: 'sm' | 'default' | 'lg' | 'bar' | 'bar-sm'
    dateFormat?: DateFormat
    hasDateInput?: boolean
    hasTodayMark?: boolean
    isDateDisabled?: (date: Date) => boolean
    defaultMonth?: Date
    placeholder?: string
    id?: string
    name?: string
    ariaLabel?: string
    'aria-invalid'?: ComponentProps<'button'>['aria-invalid']
    'aria-describedby'?: string
    disabled?: boolean
    ref?: Ref<HTMLButtonElement>
    labels?: Partial<SharpeningLabels['datePicker']>
    className?: string
}

const isComposingKey = (event: globalThis.KeyboardEvent) => event.isComposing || event.keyCode === COMPOSITION_KEY_CODE

export const DatePicker: FC<DatePickerProps> = ({
    value,
    onChange,
    onClear,
    size = 'default',
    dateFormat = 'YYYY-MM-DD',
    hasDateInput = false,
    hasTodayMark = false,
    isDateDisabled,
    defaultMonth,
    placeholder,
    id,
    name,
    ariaLabel,
    'aria-invalid': ariaInvalid,
    'aria-describedby': ariaDescribedby,
    disabled = false,
    ref,
    labels,
    className,
}) => {
    const calendarRef = useRef<HTMLDivElement>(null)
    const sentDateKeyRef = useRef<string | null>(null)

    const [isOpen, setIsOpen] = useState(false)
    const [draft, setDraft] = useState<DateDraft | null>(null)
    const [typedDateCount, setTypedDateCount] = useState(0)

    const errorId = useId()
    const text = useLabels('datePicker', DEFAULT_LABELS, labels, { placeholder })

    const selectedDate = value && !Number.isNaN(value.getTime()) ? value : undefined
    const selectedDateKey = selectedDate ? formatDate(selectedDate, FORM_DATE_FORMAT) : ''
    const selectedDateText = selectedDate ? formatDate(selectedDate, dateFormat) : ''
    const formatted = selectedDate ? selectedDateText : text.placeholder

    const readDraft = (draftText: string) => {
        const parsed = parseDate(draftText)
        const isComplete = parsed?.hasTwoDigitParts ?? false

        if (!parsed?.date) {
            return { date: null, isComplete, message: text.invalidDateMessage }
        }

        return isDateDisabled?.(parsed.date)
            ? { date: null, isComplete, message: text.unavailableDateMessage }
            : { date: parsed.date, isComplete, message: null }
    }

    const readErrorMessage = () => {
        if (!draft || draft.text.trim() === '') {
            return null
        }

        const { isComplete, message } = readDraft(draft.text)

        return message !== null && (draft.isChecked || isComplete) ? formatLabel(message, { format: dateFormat }) : null
    }

    const errorMessage = readErrorMessage()

    const sendDraftDate = (date: Date | null) => {
        const dateKey = date ? formatDate(date, FORM_DATE_FORMAT) : ''

        if (dateKey === (sentDateKeyRef.current ?? selectedDateKey)) {
            return
        }

        sentDateKeyRef.current = dateKey

        if (date) {
            onChange?.(date)
            return
        }

        onClear?.()
    }

    const settleDraft = () => {
        if (!draft) {
            return true
        }

        if (draft.text.trim() === '') {
            if (onClear) {
                sendDraftDate(null)
            }
            return true
        }

        const { date } = readDraft(draft.text)

        if (date) {
            sendDraftDate(date)
        }

        return date !== null
    }

    const settleDraftInPlace = () => {
        const isSettled = settleDraft()
        setDraft((current) => (current && !isSettled ? { ...current, isChecked: true } : null))

        return isSettled
    }

    const handleClose = () => {
        setDraft(null)
        setIsOpen(false)
    }

    const handleOpenChange = (nextIsOpen: boolean) => {
        if (!nextIsOpen) {
            settleDraft()
        }

        setDraft(null)
        setIsOpen(nextIsOpen)
    }

    const handleOpenAutoFocus = (event: Event) => {
        event.preventDefault()
        calendarRef.current?.querySelector<HTMLButtonElement>(TAB_STOP_DAY_SELECTOR)?.focus({ preventScroll: true })
    }

    const handleFocusInside = (event: FocusEvent<HTMLDivElement>) => {
        if (event.target.matches(':focus-visible')) {
            event.target.scrollIntoView({ block: 'nearest' })
        }
    }

    const handleEscapeKeyDown = (event: globalThis.KeyboardEvent) => {
        event.preventDefault()

        if (!isComposingKey(event)) {
            handleClose()
        }
    }

    const handleSelectDate = (date: Date) => {
        onChange?.(date)
        handleClose()
    }

    const handleChangeText = (event: ChangeEvent<HTMLInputElement>) => {
        const nextText = event.target.value
        const { date, isComplete } = readDraft(nextText)

        if (!draft) {
            sentDateKeyRef.current = null
        }

        setDraft({ text: nextText, isChecked: false })

        if (date && isComplete) {
            sendDraftDate(date)
            setTypedDateCount((count) => count + 1)
        }
    }

    const handleBlurInput = (event: FocusEvent<HTMLInputElement>) => {
        if (document.activeElement === event.currentTarget) {
            return
        }

        settleDraftInPlace()
    }

    const handleInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (isComposingKey(event.nativeEvent)) {
            return
        }

        if (event.key === 'Tab' && !event.ctrlKey && draft) {
            flushSync(() => {
                if (settleDraftInPlace()) {
                    setTypedDateCount((count) => count + 1)
                }
            })
            return
        }

        if (event.key !== 'Enter') {
            return
        }

        event.preventDefault()

        if (settleDraftInPlace()) {
            handleClose()
        }
    }

    const handlePressCalendar = (event: MouseEvent<HTMLDivElement>) => {
        if (draft) {
            event.preventDefault()
        }
    }

    const calendar = (
        <Calendar
            key={typedDateCount}
            selected={selectedDate}
            defaultMonth={defaultMonth}
            onSelect={handleSelectDate}
            hasTodayMark={hasTodayMark}
            isDateDisabled={isDateDisabled}
            className={cn('border-0', hasDateInput && 'bg-transparent')}
        />
    )

    return (
        <>
            <Popover open={isOpen} onOpenChange={handleOpenChange}>
                <PopoverTrigger asChild>
                    <Button
                        ref={ref}
                        id={id}
                        variant='outline'
                        size={size}
                        disabled={disabled}
                        aria-label={ariaLabel ? `${ariaLabel}, ${formatted}` : undefined}
                        aria-invalid={ariaInvalid}
                        aria-describedby={ariaDescribedby}
                        data-slot='date-picker'
                        className={cn('justify-start', className)}>
                        <CalendarIcon className='size-3.5 text-muted-foreground' />
                        <span className={cn('leading-none', selectedDate ? 'font-mono tabular-nums' : 'text-muted-foreground')}>{formatted}</span>
                    </Button>
                </PopoverTrigger>
                <PopoverContent
                    align='start'
                    aria-label={hasDateInput ? (ariaLabel ?? text.placeholder) : undefined}
                    onOpenAutoFocus={hasDateInput ? handleOpenAutoFocus : undefined}
                    onEscapeKeyDown={handleEscapeKeyDown}
                    className={cn('w-auto p-0', hasDateInput && 'flex max-h-(--radix-popover-content-available-height) flex-col')}>
                    {hasDateInput ? (
                        <VirtualScroll
                            className={cn('isolate flex min-h-0 flex-col', OVERLAY_TRACK_CLASS_NAME)}
                            viewportClassName='relative min-h-0 flex-auto'>
                            <div onFocus={handleFocusInside} className='w-64'>
                                <Input
                                    type='text'
                                    inputMode='numeric'
                                    autoComplete='off'
                                    enterKeyHint='done'
                                    aria-label={text.dateInput}
                                    aria-invalid={errorMessage === null ? undefined : true}
                                    aria-describedby={errorMessage ? errorId : undefined}
                                    placeholder={dateFormat}
                                    value={draft?.text ?? selectedDateText}
                                    onChange={handleChangeText}
                                    onBlur={handleBlurInput}
                                    onKeyDown={handleInputKeyDown}
                                    className='rounded-none border-0 border-b border-border px-3 font-mono tabular-nums'
                                />
                                {errorMessage && (
                                    <FieldError id={errorId} className='px-3 pt-2 leading-4'>
                                        {errorMessage}
                                    </FieldError>
                                )}
                                <div ref={calendarRef} onMouseDown={handlePressCalendar}>
                                    {calendar}
                                </div>
                            </div>
                        </VirtualScroll>
                    ) : (
                        calendar
                    )}
                </PopoverContent>
            </Popover>
            {name !== undefined && <input type='hidden' name={name} value={selectedDateKey} disabled={disabled} />}
        </>
    )
}
