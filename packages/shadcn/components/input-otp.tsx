'use client'

import { useRef, type ChangeEvent, type ClipboardEvent, type FC, type KeyboardEvent, type SyntheticEvent } from 'react'
import { cn } from '../lib/cn'
import type { SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'

const DEFAULT_LABELS: SharpeningLabels['inputOtp'] = { ariaLabel: '인증 코드' }
const OTP_SLOT_SIZE = {
    sm: 'size-7 text-xs',
    default: 'size-8 text-xs',
    lg: 'size-9 text-sm',
} as const

export type InputOtpProps = {
    length?: number
    value: string
    onChange: (value: string) => void
    size?: keyof typeof OTP_SLOT_SIZE
    disabled?: boolean
    ariaLabel?: string
    className?: string
}

const normalizeSlots = (raw: string, length: number) => Array.from({ length }, (_, index) => (/\d/.test(raw[index] ?? '') ? (raw[index] ?? '') : ''))

const serializeSlots = (slots: readonly string[]) =>
    slots
        .map((slot) => (slot === '' ? ' ' : slot))
        .join('')
        .replace(/\s+$/, '')

export const InputOtp: FC<InputOtpProps> = ({ length = 6, value, onChange, size = 'default', disabled = false, ariaLabel, className }) => {
    const inputsRef = useRef<Array<HTMLInputElement | null>>([])
    const text = useLabels('inputOtp', DEFAULT_LABELS, { ariaLabel })
    const slots = normalizeSlots(value, length)

    const focusSlot = (targetIndex: number) => {
        const clamped = Math.max(0, Math.min(length - 1, targetIndex))
        inputsRef.current[clamped]?.focus()
        inputsRef.current[clamped]?.select()
    }

    const updateSlot = (index: number, nextDigit: string) => {
        const nextSlots = slots.map((digit, slotIndex) => (slotIndex === index ? nextDigit : digit))
        onChange(serializeSlots(nextSlots))
    }

    const handleChange = (index: number, event: ChangeEvent<HTMLInputElement>) => {
        const digitsOnly = event.target.value.replace(/\D/g, '')

        if (digitsOnly.length > 1) {
            const nextSlots = [...slots]
            digitsOnly
                .slice(0, length - index)
                .split('')
                .forEach((char, offset) => {
                    nextSlots[index + offset] = char
                })
            onChange(serializeSlots(nextSlots))
            focusSlot(index + digitsOnly.length)
            return
        }

        const cleaned = digitsOnly.slice(-1)
        updateSlot(index, cleaned)

        if (cleaned && index < length - 1) {
            focusSlot(index + 1)
        }
    }

    const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Backspace') {
            event.preventDefault()

            if (slots[index]) {
                updateSlot(index, '')
                return
            }

            if (index > 0) {
                updateSlot(index - 1, '')
                focusSlot(index - 1)
            }
            return
        }

        if (event.key === 'Delete') {
            event.preventDefault()
            updateSlot(index, '')
            return
        }

        if (event.key === 'ArrowLeft' && index > 0) {
            event.preventDefault()
            focusSlot(index - 1)
            return
        }

        if (event.key === 'ArrowRight' && index < length - 1) {
            event.preventDefault()
            focusSlot(index + 1)
        }
    }

    const handleSelect = (event: SyntheticEvent<HTMLInputElement>) => {
        const slot = event.currentTarget

        if (slot.value !== '' && slot.selectionStart === slot.selectionEnd) {
            slot.select()
        }
    }

    const handlePaste = (index: number, event: ClipboardEvent<HTMLInputElement>) => {
        const pastedDigits = event.clipboardData.getData('text').replace(/\D/g, '')

        if (!pastedDigits) {
            return
        }

        event.preventDefault()
        const nextSlots = [...slots]
        pastedDigits
            .slice(0, length - index)
            .split('')
            .forEach((char, offset) => {
                nextSlots[index + offset] = char
            })
        onChange(serializeSlots(nextSlots))
        focusSlot(index + pastedDigits.length)
    }

    return (
        <div role='group' aria-label={text.ariaLabel} data-slot='input-otp' className={cn('inline-flex items-center gap-1', className)}>
            {slots.map((digit, index) => {
                const slotNumber = index + 1
                return (
                    <input
                        key={`otp-slot-${slotNumber}`}
                        ref={(element) => {
                            inputsRef.current[index] = element
                        }}
                        type='text'
                        inputMode='numeric'
                        autoComplete={index === 0 ? 'one-time-code' : 'off'}
                        maxLength={1}
                        value={digit}
                        disabled={disabled}
                        aria-label={`${text.ariaLabel} ${slotNumber}`}
                        onFocus={(event) => event.currentTarget.select()}
                        onSelect={handleSelect}
                        onChange={(event) => handleChange(index, event)}
                        onKeyDown={(event) => handleKeyDown(index, event)}
                        onPaste={(event) => handlePaste(index, event)}
                        className={cn(
                            'rounded-[var(--sp-radius-control)] border border-input bg-transparent text-center font-mono leading-none font-medium text-foreground tabular-nums transition-colors outline-none focus-visible:border-ring disabled:opacity-40',
                            OTP_SLOT_SIZE[size],
                        )}
                    />
                )
            })}
        </div>
    )
}
