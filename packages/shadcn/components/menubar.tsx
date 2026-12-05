'use client'

import { Menubar as RadixMenubar } from 'radix-ui'
import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'

const MENUBAR_COLLISION_PADDING_PX = 8

export const Menubar: FC<ComponentProps<typeof RadixMenubar.Root>> = ({ className, ...props }) => (
    <RadixMenubar.Root data-slot='menubar' className={cn('flex h-9 items-stretch gap-0 border-b border-border bg-card px-0', className)} {...props} />
)

export const MenubarMenu: FC<ComponentProps<typeof RadixMenubar.Menu>> = (props) => <RadixMenubar.Menu data-slot='menubar-menu' {...props} />

export const MenubarTrigger: FC<ComponentProps<typeof RadixMenubar.Trigger>> = ({ className, ...props }) => (
    <RadixMenubar.Trigger
        data-slot='menubar-trigger'
        className={cn(
            'inline-flex h-full items-center justify-center gap-1.5 rounded-none border-e border-border px-3 text-xs leading-none font-medium text-muted-foreground transition-colors outline-none select-none hover:bg-muted/60 hover:text-foreground focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring data-[state=open]:bg-muted data-[state=open]:text-foreground [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0',
            className,
        )}
        {...props}
    />
)

export const MenubarContent: FC<ComponentProps<typeof RadixMenubar.Content>> = ({
    className,
    sideOffset = 4,
    collisionPadding = MENUBAR_COLLISION_PADDING_PX,
    ...props
}) => (
    <RadixMenubar.Portal data-slot='menubar-portal'>
        <RadixMenubar.Content
            data-slot='menubar-content'
            sideOffset={sideOffset}
            collisionPadding={collisionPadding}
            className={cn(
                'z-50 min-w-44 rounded-none border border-border bg-popover p-1 text-xs text-popover-foreground shadow-lg outline-none data-[state=closed]:animate-sp-overlay-out data-[state=open]:animate-sp-overlay-in',
                className,
            )}
            {...props}
        />
    </RadixMenubar.Portal>
)

export const MenubarItem: FC<ComponentProps<typeof RadixMenubar.Item>> = ({ className, ...props }) => (
    <RadixMenubar.Item
        data-slot='menubar-item'
        className={cn(
            'flex h-7 cursor-default items-center justify-between gap-2 rounded-[var(--sp-radius-control)] px-2 text-xs leading-none outline-none select-none focus:bg-muted focus:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-40 [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0',
            className,
        )}
        {...props}
    />
)

export const MenubarSeparator: FC<ComponentProps<typeof RadixMenubar.Separator>> = ({ className, ...props }) => (
    <RadixMenubar.Separator data-slot='menubar-separator' className={cn('-mx-1 my-1 h-px bg-border', className)} {...props} />
)

export const MenubarShortcut: FC<ComponentProps<'span'>> = ({ className, ...props }) => (
    <span data-slot='menubar-shortcut' className={cn('ms-auto font-mono text-3xs tracking-widest text-muted-foreground', className)} {...props} />
)
