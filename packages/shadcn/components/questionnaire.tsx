'use client'

import type { FC } from 'react'
import { cn } from '../lib/cn'

export type QuestionnaireOption = {
    value: string
    label: string
    hint?: string
}

export type QuestionnaireProps = {
    question: string
    options: readonly QuestionnaireOption[]
    value: string
    onChange: (value: string) => void
    className?: string
}

export const Questionnaire: FC<QuestionnaireProps> = ({ question, options, value, onChange, className }) => (
    <fieldset data-slot='questionnaire' className={cn('flex flex-col gap-2 border border-border bg-card p-3', className)}>
        <legend className='float-left text-2xs leading-4 font-medium tracking-[0.025em] text-muted-foreground uppercase'>{question}</legend>
        <div className='grid grid-cols-1 gap-1.5 md:grid-cols-2'>
            {options.map((option) => {
                const isSelected = option.value === value

                return (
                    <button
                        key={option.value}
                        type='button'
                        aria-pressed={isSelected}
                        onClick={() => onChange(option.value)}
                        className={cn(
                            'flex min-h-8 items-center justify-between gap-2 rounded-[var(--sp-radius-control)] border px-2.5 py-1.5 text-start text-xs leading-none transition-colors outline-none focus-visible:border-ring',
                            isSelected
                                ? 'border-border bg-foreground text-background'
                                : 'border-border bg-transparent text-foreground hover:bg-muted/60',
                        )}>
                        <span className='leading-4 font-medium'>{option.label}</span>
                        {option.hint && (
                            <span
                                className={cn(
                                    'shrink-0 font-mono text-2xs leading-none',
                                    isSelected ? 'text-background/75' : 'text-muted-foreground',
                                )}>
                                {option.hint}
                            </span>
                        )}
                    </button>
                )
            })}
        </div>
    </fieldset>
)
