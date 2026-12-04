'use client'

import { ContextMenu as RadixContextMenu } from 'radix-ui'
import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'

const CONTEXT_MENU_COLLISION_PADDING_PX = 8

export const ContextMenu: FC<ComponentProps<typeof RadixContextMenu.Root>> = (props) => <RadixContextMenu.Root data-slot='context-menu' {...props} />

export const ContextMenuTrigger: FC<ComponentProps<typeof RadixContextMenu.Trigger>> = (props) => (
    <RadixContextMenu.Trigger data-slot='context-menu-trigger' {...props} />
)

export const ContextMenuContent: FC<ComponentProps<typeof RadixContextMenu.Content>> = ({
    className,
    collisionPadding = CONTEXT_MENU_COLLISION_PADDING_PX,
    ...props
}) => (
    <RadixContextMenu.Portal data-slot='context-menu-portal'>
        <RadixContextMenu.Content
            data-slot='context-menu-content'
            collisionPadding={collisionPadding}
            className={cn(
                'z-50 min-w-44 rounded-none border border-border bg-popover p-1 text-xs text-popover-foreground shadow-lg outline-none data-[state=closed]:animate-sp-overlay-out data-[state=open]:animate-sp-overlay-in',
                className,
            )}
            {...props}
        />
    </RadixContextMenu.Portal>
)

export const ContextMenuItem: FC<ComponentProps<typeof RadixContextMenu.Item>> = ({ className, ...props }) => (
    <RadixContextMenu.Item
        data-slot='context-menu-item'
        className={cn(
            'relative flex h-7 cursor-default items-center gap-2 rounded-[var(--sp-radius-control)] px-2 text-xs leading-none outline-none select-none focus:bg-muted focus:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-40 [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0',
            className,
        )}
        {...props}
    />
)

export const ContextMenuSeparator: FC<ComponentProps<typeof RadixContextMenu.Separator>> = ({ className, ...props }) => (
    <RadixContextMenu.Separator data-slot='context-menu-separator' className={cn('-mx-1 my-1 h-px bg-border', className)} {...props} />
)

export const ContextMenuLabel: FC<ComponentProps<typeof RadixContextMenu.Label>> = ({ className, ...props }) => (
    <RadixContextMenu.Label
        data-slot='context-menu-label'
        className={cn('px-2 py-1 text-2xs font-medium tracking-[0.025em] text-muted-foreground uppercase', className)}
        {...props}
    />
)
