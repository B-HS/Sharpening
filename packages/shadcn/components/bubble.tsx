import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'

export type BubbleProps = ComponentProps<'div'> & {
    roleVariant?: 'user' | 'assistant' | 'system'
}

export const Bubble: FC<BubbleProps> = ({ className, roleVariant = 'assistant', ...props }) => (
    <div
        data-slot='bubble'
        data-role={roleVariant}
        className={cn(
            'rounded-[var(--sp-radius-control)] border border-border px-3 py-2 text-xs leading-relaxed text-foreground shadow-none',
            roleVariant === 'user' && 'bg-muted',
            roleVariant === 'assistant' && 'bg-card',
            roleVariant === 'system' && 'border-l-2 border-l-signal bg-sidebar font-mono text-2xs text-muted-foreground',
            className,
        )}
        {...props}
    />
)
