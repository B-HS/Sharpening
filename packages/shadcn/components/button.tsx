import type { ComponentProps, FC } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import { COARSE_POINTER_TOUCH_TARGET } from '../internal/touch-target'
import { cn } from '../lib/cn'

const ICON_TOUCH_TARGET = `relative ${COARSE_POINTER_TOUCH_TARGET}`
const FRAMED_FOCUS = 'focus-visible:border-ring aria-invalid:focus-visible:border-ring'

export const buttonVariants = cva(
    'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-[var(--sp-radius-control)] border border-transparent text-xs leading-none font-medium whitespace-nowrap transition-[background-color,color,border-color,transform,opacity] duration-150 ease-standard outline-none select-none shadow-none active:translate-y-px disabled:pointer-events-none disabled:opacity-40 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:block [&_svg]:shrink-0 [&_svg:not([class*="size-"])]:size-3.5',
    {
        variants: {
            variant: {
                default: 'bg-primary text-primary-foreground hover:bg-primary/90',
                outline: 'border-border bg-transparent text-foreground hover:bg-muted/60',
                secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/85',
                ghost: 'text-foreground hover:bg-muted/60',
                destructive: 'border-destructive/35 bg-destructive/15 text-destructive hover:bg-destructive/22',
                signal: 'bg-signal text-signal-foreground hover:bg-signal/90',
                link: 'h-auto p-0 text-foreground underline decoration-border underline-offset-4 active:translate-y-0 hover:decoration-foreground',
            },
            size: {
                xs: `h-6 px-2 text-2xs [&_svg:not([class*="size-"])]:size-3 ${FRAMED_FOCUS}`,
                sm: `h-7 px-2.5 text-2xs ${FRAMED_FOCUS}`,
                default: `h-8 px-3 text-xs ${FRAMED_FOCUS}`,
                lg: `h-9 px-4 text-xs ${FRAMED_FOCUS}`,
                bar: 'h-full rounded-none border-0 px-3 text-xs active:translate-y-0 focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring',
                'bar-sm':
                    'h-full rounded-none border-0 px-2.5 text-2xs active:translate-y-0 focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring',
                'bar-icon': `h-full w-10 rounded-none border-0 p-0 active:translate-y-0 focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring relative`,
                icon: `size-8 p-0 ${ICON_TOUCH_TARGET} ${FRAMED_FOCUS}`,
                'icon-xs': `size-6 p-0 [&_svg:not([class*="size-"])]:size-3 ${ICON_TOUCH_TARGET} ${FRAMED_FOCUS}`,
                'icon-sm': `size-7 p-0 ${ICON_TOUCH_TARGET} ${FRAMED_FOCUS}`,
                'icon-lg': `size-9 p-0 ${FRAMED_FOCUS}`,
            },
        },
        defaultVariants: {
            variant: 'default',
            size: 'default',
        },
    },
)

export type ButtonProps = ComponentProps<'button'> &
    VariantProps<typeof buttonVariants> & {
        asChild?: boolean
    }

export const Button: FC<ButtonProps> = ({ className, variant, size, asChild = false, ...props }) => {
    const Comp = asChild ? Slot.Root : 'button'

    return <Comp data-slot='button' data-variant={variant} data-size={size} className={cn(buttonVariants({ variant, size, className }))} {...props} />
}
