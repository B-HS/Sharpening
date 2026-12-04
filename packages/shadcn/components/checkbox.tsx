'use client'

import type { ComponentProps, FC } from 'react'
import { Check, Minus } from 'lucide-react'
import { Checkbox as RadixCheckbox } from 'radix-ui'
import { cn } from '../lib/cn'

export type CheckboxProps = ComponentProps<typeof RadixCheckbox.Root>

export const Checkbox: FC<CheckboxProps> = ({ className, ...props }) => (
    <RadixCheckbox.Root
        data-slot='checkbox'
        className={cn(
            'peer group/checkbox flex size-4 shrink-0 items-center justify-center rounded-[var(--sp-radius-control)] border border-input bg-transparent text-primary-foreground shadow-none transition-colors outline-none focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-40 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:focus-visible:border-ring data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:focus-visible:border-ring',
            className,
        )}
        {...props}>
        <RadixCheckbox.Indicator data-slot='checkbox-indicator' className='grid place-content-center text-current'>
            <Check className='size-3 stroke-[2.5] group-data-[state=indeterminate]/checkbox:hidden' />
            <Minus className='hidden size-3 stroke-[2.5] group-data-[state=indeterminate]/checkbox:block' />
        </RadixCheckbox.Indicator>
    </RadixCheckbox.Root>
)
