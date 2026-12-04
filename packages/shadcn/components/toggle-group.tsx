'use client'

import type { ComponentProps, FC } from 'react'
import { ToggleGroup as RadixToggleGroup } from 'radix-ui'
import { cn } from '../lib/cn'

const TOGGLE_GROUP_SIZE = {
    sm: 'h-7',
    default: 'h-8',
} as const

export type ToggleGroupProps = ComponentProps<typeof RadixToggleGroup.Root> & {
    variant?: 'default' | 'flush'
    size?: keyof typeof TOGGLE_GROUP_SIZE
}

export const ToggleGroup: FC<ToggleGroupProps> = ({ className, variant = 'default', size = 'default', ...props }) => (
    <RadixToggleGroup.Root
        data-slot='toggle-group'
        data-variant={variant}
        data-size={size}
        className={cn(
            'inline-flex items-stretch overflow-hidden',
            variant === 'flush'
                ? 'h-full rounded-none border-y-0 border-r-0 border-l border-border bg-transparent'
                : cn('rounded-[var(--sp-radius-control)] border border-border bg-card', TOGGLE_GROUP_SIZE[size]),
            className,
        )}
        {...props}
    />
)

export type ToggleGroupItemProps = ComponentProps<typeof RadixToggleGroup.Item>

export const ToggleGroupItem: FC<ToggleGroupItemProps> = ({ className, ...props }) => (
    <RadixToggleGroup.Item
        data-slot='toggle-group-item'
        className={cn(
            'inline-flex h-full items-center justify-center gap-1.5 border-r border-border px-2.5 text-2xs leading-none font-medium text-muted-foreground transition-colors outline-none select-none last:border-r-0 hover:bg-muted/60 disabled:pointer-events-none disabled:opacity-40 hover:text-foreground focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring data-[state=on]:bg-foreground data-[state=on]:text-background [&_svg]:pointer-events-none [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0',
            className,
        )}
        {...props}
    />
)
