'use client'

import { Check, Square } from 'lucide-react'
import { DropdownMenu as RadixDropdownMenu } from 'radix-ui'
import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'

const DROPDOWN_MENU_COLLISION_PADDING_PX = 8

export const DropdownMenu: FC<ComponentProps<typeof RadixDropdownMenu.Root>> = (props) => (
    <RadixDropdownMenu.Root data-slot='dropdown-menu' {...props} />
)

export const DropdownMenuTrigger: FC<ComponentProps<typeof RadixDropdownMenu.Trigger>> = (props) => (
    <RadixDropdownMenu.Trigger data-slot='dropdown-menu-trigger' {...props} />
)

export const DropdownMenuGroup: FC<ComponentProps<typeof RadixDropdownMenu.Group>> = (props) => (
    <RadixDropdownMenu.Group data-slot='dropdown-menu-group' {...props} />
)

export const DropdownMenuContent: FC<ComponentProps<typeof RadixDropdownMenu.Content>> = ({
    className,
    sideOffset = 4,
    collisionPadding = DROPDOWN_MENU_COLLISION_PADDING_PX,
    ...props
}) => (
    <RadixDropdownMenu.Portal data-slot='dropdown-menu-portal'>
        <RadixDropdownMenu.Content
            data-slot='dropdown-menu-content'
            sideOffset={sideOffset}
            collisionPadding={collisionPadding}
            className={cn(
                'z-50 min-w-44 rounded-none border border-border bg-popover p-1 text-xs text-popover-foreground shadow-lg outline-none data-[state=closed]:animate-sp-overlay-out data-[state=open]:animate-sp-overlay-in',
                className,
            )}
            {...props}
        />
    </RadixDropdownMenu.Portal>
)

export const DropdownMenuItem: FC<ComponentProps<typeof RadixDropdownMenu.Item>> = ({ className, ...props }) => (
    <RadixDropdownMenu.Item
        data-slot='dropdown-menu-item'
        className={cn(
            'relative flex h-7 cursor-default items-center gap-2 rounded-[var(--sp-radius-control)] px-2 text-xs leading-none outline-none select-none focus:bg-muted focus:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-40 [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0',
            className,
        )}
        {...props}
    />
)

export const DropdownMenuCheckboxItem: FC<ComponentProps<typeof RadixDropdownMenu.CheckboxItem>> = ({ className, children, checked, ...props }) => (
    <RadixDropdownMenu.CheckboxItem
        data-slot='dropdown-menu-checkbox-item'
        checked={checked}
        className={cn(
            'relative flex h-7 cursor-default items-center gap-2 rounded-[var(--sp-radius-control)] ps-7 pe-2 text-xs leading-none outline-none select-none focus:bg-muted focus:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-40',
            className,
        )}
        {...props}>
        <span className='absolute inset-s-2 flex size-3.5 items-center justify-center'>
            <RadixDropdownMenu.ItemIndicator>
                <Check className='size-3' />
            </RadixDropdownMenu.ItemIndicator>
        </span>
        {children}
    </RadixDropdownMenu.CheckboxItem>
)

export const DropdownMenuRadioGroup: FC<ComponentProps<typeof RadixDropdownMenu.RadioGroup>> = (props) => (
    <RadixDropdownMenu.RadioGroup data-slot='dropdown-menu-radio-group' {...props} />
)

export const DropdownMenuRadioItem: FC<ComponentProps<typeof RadixDropdownMenu.RadioItem>> = ({ className, children, ...props }) => (
    <RadixDropdownMenu.RadioItem
        data-slot='dropdown-menu-radio-item'
        className={cn(
            'relative flex h-7 cursor-default items-center gap-2 rounded-[var(--sp-radius-control)] ps-7 pe-2 text-xs leading-none outline-none select-none focus:bg-muted focus:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-40',
            className,
        )}
        {...props}>
        <span className='absolute inset-s-2 flex size-3.5 items-center justify-center'>
            <RadixDropdownMenu.ItemIndicator>
                <Square className='size-2 fill-current' />
            </RadixDropdownMenu.ItemIndicator>
        </span>
        {children}
    </RadixDropdownMenu.RadioItem>
)

export const DropdownMenuSeparator: FC<ComponentProps<typeof RadixDropdownMenu.Separator>> = ({ className, ...props }) => (
    <RadixDropdownMenu.Separator data-slot='dropdown-menu-separator' className={cn('-mx-1 my-1 h-px bg-border', className)} {...props} />
)

export const DropdownMenuLabel: FC<ComponentProps<typeof RadixDropdownMenu.Label>> = ({ className, ...props }) => (
    <RadixDropdownMenu.Label
        data-slot='dropdown-menu-label'
        className={cn('px-2 py-1 text-2xs font-medium tracking-[0.025em] text-muted-foreground uppercase', className)}
        {...props}
    />
)

export const DropdownMenuShortcut: FC<ComponentProps<'span'>> = ({ className, ...props }) => (
    <span
        data-slot='dropdown-menu-shortcut'
        className={cn('ms-auto font-mono text-3xs tracking-widest text-muted-foreground', className)}
        {...props}
    />
)
