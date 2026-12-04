import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'

export type InputProps = ComponentProps<'input'>

export const Input: FC<InputProps> = ({ className, type, ...props }) => (
    <input
        type={type}
        data-slot='input'
        className={cn(
            'h-8 w-full min-w-0 rounded-[var(--sp-radius-control)] border border-input bg-transparent px-2.5 py-1 text-xs text-foreground shadow-none transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-xs file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-40 aria-invalid:border-destructive aria-invalid:focus-visible:border-ring',
            className,
        )}
        {...props}
    />
)
