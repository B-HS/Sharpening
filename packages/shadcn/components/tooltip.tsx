'use client'

import type { ComponentProps, FC } from 'react'
import { Tooltip as RadixTooltip } from 'radix-ui'
import { cn } from '../lib/cn'

const TOOLTIP_COLLISION_PADDING_PX = 8

export const TooltipProvider: FC<ComponentProps<typeof RadixTooltip.Provider>> = ({ children, ...props }) => (
    <RadixTooltip.Provider {...props}>{children}</RadixTooltip.Provider>
)

export const Tooltip: FC<ComponentProps<typeof RadixTooltip.Root>> = ({ children, ...props }) => (
    <RadixTooltip.Root {...props}>{children}</RadixTooltip.Root>
)

export const TooltipTrigger: FC<ComponentProps<typeof RadixTooltip.Trigger>> = ({ children, ...props }) => (
    <RadixTooltip.Trigger {...props}>{children}</RadixTooltip.Trigger>
)

export const TooltipContent: FC<ComponentProps<typeof RadixTooltip.Content>> = ({
    className,
    sideOffset = 4,
    collisionPadding = TOOLTIP_COLLISION_PADDING_PX,
    ...props
}) => (
    <RadixTooltip.Portal>
        <RadixTooltip.Content
            data-slot='tooltip-content'
            sideOffset={sideOffset}
            collisionPadding={collisionPadding}
            className={cn(
                'z-50 inline-flex items-center gap-1.5 rounded-[var(--sp-radius-control)] border border-border bg-popover px-2.5 py-1.5 text-2xs leading-none font-medium text-popover-foreground shadow-md data-[state=closed]:animate-sp-overlay-out data-[state=delayed-open]:animate-sp-overlay-in data-[state=instant-open]:animate-sp-overlay-in [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0',
                className,
            )}
            {...props}
        />
    </RadixTooltip.Portal>
)
