'use client'

import { Popover as RadixPopover } from 'radix-ui'
import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'

const POPOVER_COLLISION_PADDING_PX = 8

export const Popover: FC<ComponentProps<typeof RadixPopover.Root>> = (props) => <RadixPopover.Root data-slot='popover' {...props} />

export const PopoverTrigger: FC<ComponentProps<typeof RadixPopover.Trigger>> = (props) => (
    <RadixPopover.Trigger data-slot='popover-trigger' {...props} />
)

export const PopoverContent: FC<ComponentProps<typeof RadixPopover.Content>> = ({
    className,
    align = 'center',
    sideOffset = 4,
    collisionPadding = POPOVER_COLLISION_PADDING_PX,
    ...props
}) => (
    <RadixPopover.Portal data-slot='popover-portal'>
        <RadixPopover.Content
            data-slot='popover-content'
            align={align}
            sideOffset={sideOffset}
            collisionPadding={collisionPadding}
            className={cn(
                'z-50 w-72 rounded-none border border-border bg-popover text-xs text-popover-foreground shadow-lg outline-none data-[state=closed]:animate-sp-overlay-out data-[state=open]:animate-sp-overlay-in',
                className,
            )}
            {...props}
        />
    </RadixPopover.Portal>
)
