'use client'

import type { ComponentProps, FC } from 'react'
import { Avatar as RadixAvatar } from 'radix-ui'
import { cn } from '../lib/cn'

export type AvatarProps = ComponentProps<typeof RadixAvatar.Root>

export const Avatar: FC<AvatarProps> = ({ className, ...props }) => (
    <RadixAvatar.Root
        data-slot='avatar'
        className={cn('relative flex size-8 shrink-0 overflow-hidden rounded-[var(--sp-radius-control)] border border-border bg-muted', className)}
        {...props}
    />
)

export const AvatarImage: FC<ComponentProps<typeof RadixAvatar.Image>> = ({ className, ...props }) => (
    <RadixAvatar.Image data-slot='avatar-image' className={cn('aspect-square size-full object-cover', className)} {...props} />
)

export const AvatarFallback: FC<ComponentProps<typeof RadixAvatar.Fallback>> = ({ className, ...props }) => (
    <RadixAvatar.Fallback
        data-slot='avatar-fallback'
        className={cn('flex size-full items-center justify-center bg-muted font-mono text-2xs font-medium text-muted-foreground', className)}
        {...props}
    />
)
