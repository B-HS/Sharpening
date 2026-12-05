import type { ComponentProps, FC } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../lib/cn'

export const alertVariants = cva(
    'relative flex flex-col gap-1 rounded-[var(--sp-radius-control)] border border-border border-s-4 bg-popover px-3 py-2.5 text-xs text-popover-foreground shadow-none',
    {
        variants: {
            variant: {
                default: 'border-s-primary',
                destructive: 'border-s-destructive',
                warning: 'border-s-warning',
                success: 'border-s-success',
                info: 'border-s-ring',
            },
        },
        defaultVariants: {
            variant: 'default',
        },
    },
)

export type AlertProps = ComponentProps<'div'> & VariantProps<typeof alertVariants>

export const Alert: FC<AlertProps> = ({ className, variant, ...props }) => (
    <div role='alert' data-slot='alert' className={cn(alertVariants({ variant }), className)} {...props} />
)

export const AlertTitle: FC<ComponentProps<'h5'>> = ({ className, ...props }) => (
    <h5
        data-slot='alert-title'
        className={cn(
            'flex items-center gap-1.5 text-xs leading-none font-semibold text-foreground [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0',
            className,
        )}
        {...props}
    />
)

export const AlertDescription: FC<ComponentProps<'p'>> = ({ className, ...props }) => (
    <p data-slot='alert-description' className={cn('text-2xs leading-relaxed text-muted-foreground', className)} {...props} />
)
