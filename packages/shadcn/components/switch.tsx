'use client'

import type { ComponentProps, FC } from 'react'
import { Switch as RadixSwitch } from 'radix-ui'
import { cn } from '../lib/cn'

export type SwitchProps = ComponentProps<typeof RadixSwitch.Root>

export const Switch: FC<SwitchProps> = ({ className, ...props }) => (
    <RadixSwitch.Root
        data-slot='switch'
        className={cn(
            'peer inline-flex h-5 w-9 shrink-0 items-center rounded-[var(--sp-radius-control)] border border-border bg-muted p-0.5 shadow-none transition-colors outline-none focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-40 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:focus-visible:border-ring',
            className,
        )}
        {...props}>
        <RadixSwitch.Thumb
            data-slot='switch-thumb'
            className='pointer-events-none block size-3.5 rounded-[var(--sp-radius-thumb)] bg-foreground transition-transform duration-150 ease-standard data-[state=checked]:translate-x-4 data-[state=checked]:bg-primary-foreground data-[state=unchecked]:translate-x-0'
        />
    </RadixSwitch.Root>
)
