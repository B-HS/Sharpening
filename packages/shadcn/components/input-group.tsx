import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'

export type InputGroupProps = ComponentProps<'div'>

export const InputGroup: FC<InputGroupProps> = ({ className, ...props }) => (
    <div
        data-slot='input-group'
        className={cn(
            'flex h-8 w-full items-stretch rounded-[var(--sp-radius-control)] border border-input bg-transparent transition-colors focus-within:border-ring has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:focus-within:border-ring [&_[data-slot=input]]:h-full [&_[data-slot=input]]:border-0',
            className,
        )}
        {...props}
    />
)

export type InputGroupAddonProps = ComponentProps<'div'>

export const InputGroupAddon: FC<InputGroupAddonProps> = ({ className, ...props }) => (
    <div
        data-slot='input-group-addon'
        className={cn(
            'flex shrink-0 items-center gap-1.5 border-border bg-muted/50 px-2.5 text-2xs leading-none font-medium text-muted-foreground first:border-e last:border-s [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0',
            className,
        )}
        {...props}
    />
)
