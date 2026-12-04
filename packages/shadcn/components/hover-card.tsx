'use client'

import { HoverCard as RadixHoverCard } from 'radix-ui'
import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'

export const HoverCard: FC<ComponentProps<typeof RadixHoverCard.Root>> = (props) => <RadixHoverCard.Root data-slot='hover-card' {...props} />

export const HoverCardTrigger: FC<ComponentProps<typeof RadixHoverCard.Trigger>> = (props) => (
    <RadixHoverCard.Trigger data-slot='hover-card-trigger' {...props} />
)

export const HoverCardContent: FC<ComponentProps<typeof RadixHoverCard.Content>> = ({ className, align = 'center', sideOffset = 4, ...props }) => (
    <RadixHoverCard.Portal data-slot='hover-card-portal'>
        <RadixHoverCard.Content
            data-slot='hover-card-content'
            align={align}
            sideOffset={sideOffset}
            className={cn(
                'z-50 w-64 rounded-none border border-border bg-popover p-3 text-xs text-popover-foreground shadow-lg outline-none data-[state=closed]:animate-sp-overlay-out data-[state=open]:animate-sp-overlay-in',
                className,
            )}
            {...props}
        />
    </RadixHoverCard.Portal>
)
