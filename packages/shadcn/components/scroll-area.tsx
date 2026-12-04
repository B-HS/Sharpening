'use client'

import { ScrollArea as RadixScrollArea } from 'radix-ui'
import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'

export const ScrollBar: FC<ComponentProps<typeof RadixScrollArea.Scrollbar>> = ({ className, orientation = 'vertical', ...props }) => (
    <RadixScrollArea.Scrollbar
        data-slot='scroll-area-scrollbar'
        orientation={orientation}
        className={cn(
            'flex touch-none p-px select-none',
            orientation === 'vertical' ? 'h-full w-1.5 border-l border-l-transparent' : 'h-1.5 flex-col border-t border-t-transparent',
            className,
        )}
        {...props}>
        <RadixScrollArea.Thumb data-slot='scroll-area-thumb' className='relative flex-1 rounded-none bg-border' />
    </RadixScrollArea.Scrollbar>
)

export const ScrollArea: FC<ComponentProps<typeof RadixScrollArea.Root>> = ({ className, children, ...props }) => (
    <RadixScrollArea.Root data-slot='scroll-area' className={cn('relative overflow-hidden', className)} {...props}>
        <RadixScrollArea.Viewport data-slot='scroll-area-viewport' className='size-full rounded-none'>
            {children}
        </RadixScrollArea.Viewport>
        <ScrollBar />
        <RadixScrollArea.Corner />
    </RadixScrollArea.Root>
)
