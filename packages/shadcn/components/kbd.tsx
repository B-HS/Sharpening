import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'

export type KbdProps = ComponentProps<'kbd'>

export const Kbd: FC<KbdProps> = ({ className, ...props }) => (
    <kbd
        data-slot='kbd'
        className={cn(
            'inline-flex h-5 min-w-5 items-center justify-center rounded-[var(--sp-radius-control)] border border-border bg-muted px-1.5 font-mono text-3xs leading-none font-medium text-muted-foreground select-none',
            className,
        )}
        {...props}
    />
)
