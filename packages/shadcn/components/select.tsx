'use client'

import { Check, ChevronDown } from 'lucide-react'
import { Select as RadixSelect } from 'radix-ui'
import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'

const SELECT_COLLISION_PADDING_PX = 8

export const Select: FC<ComponentProps<typeof RadixSelect.Root>> = (props) => <RadixSelect.Root data-slot='select' {...props} />

export const SelectGroup: FC<ComponentProps<typeof RadixSelect.Group>> = (props) => <RadixSelect.Group data-slot='select-group' {...props} />

export const SelectValue: FC<ComponentProps<typeof RadixSelect.Value>> = (props) => <RadixSelect.Value data-slot='select-value' {...props} />

export type SelectTriggerProps = ComponentProps<typeof RadixSelect.Trigger>

export const SelectTrigger: FC<SelectTriggerProps> = ({ className, children, ...props }) => (
    <RadixSelect.Trigger
        data-slot='select-trigger'
        className={cn(
            'flex h-8 w-full items-center justify-between gap-2 rounded-[var(--sp-radius-control)] border border-input bg-transparent px-2.5 text-xs leading-none text-foreground shadow-none transition-colors outline-none focus-visible:border-ring disabled:cursor-not-allowed disabled:opacity-40 aria-invalid:border-destructive aria-invalid:focus-visible:border-ring data-[placeholder]:text-muted-foreground [&_svg]:block [&_svg]:shrink-0',
            className,
        )}
        {...props}>
        {children}
        <RadixSelect.Icon asChild>
            <ChevronDown className='size-3.5 shrink-0 text-muted-foreground' />
        </RadixSelect.Icon>
    </RadixSelect.Trigger>
)

export type SelectContentProps = ComponentProps<typeof RadixSelect.Content>

export const SelectContent: FC<SelectContentProps> = ({
    className,
    children,
    position = 'popper',
    sideOffset = 4,
    collisionPadding = SELECT_COLLISION_PADDING_PX,
    ...props
}) => (
    <RadixSelect.Portal data-slot='select-portal'>
        <RadixSelect.Content
            data-slot='select-content'
            position={position}
            sideOffset={sideOffset}
            collisionPadding={collisionPadding}
            className={cn(
                'z-50 max-h-72 min-w-[8rem] overflow-hidden rounded-none border border-border bg-popover text-popover-foreground shadow-lg data-[state=closed]:animate-sp-overlay-out data-[state=open]:animate-sp-overlay-in',
                position === 'popper' && 'min-w-(--radix-select-trigger-width)',
                className,
            )}
            {...props}>
            <RadixSelect.Viewport className={cn('p-1', position === 'popper' && 'w-full scroll-my-1')}>{children}</RadixSelect.Viewport>
        </RadixSelect.Content>
    </RadixSelect.Portal>
)

export const SelectLabel: FC<ComponentProps<typeof RadixSelect.Label>> = ({ className, ...props }) => (
    <RadixSelect.Label
        data-slot='select-label'
        className={cn('px-2 py-1 text-2xs font-medium tracking-[0.025em] text-muted-foreground uppercase', className)}
        {...props}
    />
)

export type SelectItemProps = ComponentProps<typeof RadixSelect.Item>

export const SelectItem: FC<SelectItemProps> = ({ className, children, ...props }) => (
    <RadixSelect.Item
        data-slot='select-item'
        className={cn(
            'relative flex h-7 w-full cursor-default items-center rounded-[var(--sp-radius-control)] ps-2 pe-7 text-xs leading-none outline-none select-none focus:bg-muted focus:text-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-40',
            className,
        )}
        {...props}>
        <RadixSelect.ItemText>{children}</RadixSelect.ItemText>
        <span className='absolute inset-e-2 flex size-3.5 items-center justify-center'>
            <RadixSelect.ItemIndicator>
                <Check className='size-3' />
            </RadixSelect.ItemIndicator>
        </span>
    </RadixSelect.Item>
)

export const SelectSeparator: FC<ComponentProps<typeof RadixSelect.Separator>> = ({ className, ...props }) => (
    <RadixSelect.Separator data-slot='select-separator' className={cn('-mx-1 my-1 h-px bg-border', className)} {...props} />
)
