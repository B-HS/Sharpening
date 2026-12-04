import type { ComponentProps, FC } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../lib/cn'

export const badgeVariants = cva(
    'inline-flex h-5 items-center gap-1 rounded-[var(--sp-radius-control)] border px-1.5 text-2xs leading-none font-medium tabular-nums whitespace-nowrap select-none [&_svg]:block [&_svg]:size-3 [&_svg]:shrink-0',
    {
        variants: {
            variant: {
                default: 'border-primary bg-primary text-primary-foreground',
                secondary: 'border-border bg-secondary text-secondary-foreground',
                outline: 'border-border bg-transparent text-foreground',
                signal: 'border-signal/60 bg-signal/15 text-signal',
                destructive: 'border-destructive/40 bg-destructive/15 text-destructive',
                warning: 'border-warning/40 bg-warning/15 text-warning',
                success: 'border-success/40 bg-success/15 text-success',
            },
        },
        defaultVariants: {
            variant: 'secondary',
        },
    },
)

export type BadgeProps = ComponentProps<'span'> & VariantProps<typeof badgeVariants>

export const Badge: FC<BadgeProps> = ({ className, variant, ...props }) => (
    <span data-slot='badge' className={cn(badgeVariants({ variant }), className)} {...props} />
)
