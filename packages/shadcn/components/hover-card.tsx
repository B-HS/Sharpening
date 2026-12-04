'use client'

import { HoverCard as RadixHoverCard } from 'radix-ui'
import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'

const HOVER_CARD_COLLISION_PADDING_PX = 8

export const HoverCard: FC<ComponentProps<typeof RadixHoverCard.Root>> = (props) => <RadixHoverCard.Root data-slot='hover-card' {...props} />

export const HoverCardTrigger: FC<ComponentProps<typeof RadixHoverCard.Trigger>> = (props) => (
    <RadixHoverCard.Trigger data-slot='hover-card-trigger' {...props} />
)

export const HoverCardContent: FC<ComponentProps<typeof RadixHoverCard.Content>> = ({
    className,
    align = 'center',
    sideOffset = 4,
    collisionPadding = HOVER_CARD_COLLISION_PADDING_PX,
    ...props
}) => (
    <RadixHoverCard.Portal data-slot='hover-card-portal'>
        <RadixHoverCard.Content
            data-slot='hover-card-content'
            align={align}
            sideOffset={sideOffset}
            collisionPadding={collisionPadding}
            className={cn(
                'z-50 w-64 rounded-none border border-border bg-popover text-xs text-popover-foreground shadow-lg outline-none data-[state=closed]:animate-sp-overlay-out data-[state=open]:animate-sp-overlay-in',
                className,
            )}
            {...props}
        />
    </RadixHoverCard.Portal>
)
