'use client'

import type { ComponentProps, FC } from 'react'
import { RadioGroup as RadixRadioGroup } from 'radix-ui'
import { cn } from '../lib/cn'

export type RadioGroupProps = ComponentProps<typeof RadixRadioGroup.Root>

export const RadioGroup: FC<RadioGroupProps> = ({ className, ...props }) => (
    <RadixRadioGroup.Root data-slot='radio-group' className={cn('grid gap-2', className)} {...props} />
)

export type RadioGroupItemProps = ComponentProps<typeof RadixRadioGroup.Item>

export const RadioGroupItem: FC<RadioGroupItemProps> = ({ className, ...props }) => (
    <RadixRadioGroup.Item
        data-slot='radio-group-item'
        className={cn(
            'aspect-square size-4 shrink-0 rounded-[var(--sp-radius-control)] border border-input bg-transparent text-primary shadow-none transition-colors outline-none focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-40 data-[state=checked]:border-primary data-[state=checked]:focus-visible:border-ring',
            className,
        )}
        {...props}>
        <RadixRadioGroup.Indicator data-slot='radio-group-indicator' className='flex items-center justify-center'>
            <span className='size-2 rounded-[var(--sp-radius-thumb)] bg-primary' />
        </RadixRadioGroup.Indicator>
    </RadixRadioGroup.Item>
)
