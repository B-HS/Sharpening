'use client'

import type { ComponentProps, FC } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Toggle as RadixToggle } from 'radix-ui'
import { cn } from '../lib/cn'

const FRAMED_FOCUS = 'focus-visible:border-ring data-[state=on]:focus-visible:border-ring'

export const toggleVariants = cva(
    'inline-flex items-center justify-center gap-1.5 rounded-[var(--sp-radius-control)] border border-transparent text-2xs leading-none font-medium transition-colors outline-none select-none hover:bg-muted/60 hover:text-foreground disabled:pointer-events-none disabled:opacity-40 data-[state=on]:border-border data-[state=on]:bg-foreground data-[state=on]:text-background [&_svg]:pointer-events-none [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0',
    {
        variants: {
            variant: {
                default: 'bg-transparent text-muted-foreground',
                outline: 'border-border bg-transparent text-muted-foreground',
            },
            size: {
                sm: `h-7 px-2.5 ${FRAMED_FOCUS}`,
                default: `h-8 px-3 ${FRAMED_FOCUS}`,
                lg: `h-9 px-3.5 ${FRAMED_FOCUS}`,
                bar: 'h-full rounded-none border-0 px-3 text-xs focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring',
            },
        },
        defaultVariants: {
            variant: 'outline',
            size: 'default',
        },
    },
)

export type ToggleProps = ComponentProps<typeof RadixToggle.Root> & VariantProps<typeof toggleVariants>

export const Toggle: FC<ToggleProps> = ({ className, variant, size, ...props }) => (
    <RadixToggle.Root data-slot='toggle' className={cn(toggleVariants({ variant, size }), className)} {...props} />
)
