'use client'

import type { ComponentProps, FC } from 'react'
import { Collapsible as RadixCollapsible } from 'radix-ui'
import { cn } from '../lib/cn'

export const Collapsible: FC<ComponentProps<typeof RadixCollapsible.Root>> = (props) => <RadixCollapsible.Root data-slot='collapsible' {...props} />

export const CollapsibleTrigger: FC<ComponentProps<typeof RadixCollapsible.Trigger>> = ({ className, ...props }) => (
    <RadixCollapsible.Trigger
        data-slot='collapsible-trigger'
        className={cn('[&[data-state=open]>svg]:rotate-180 [&_svg]:transition-transform [&_svg]:duration-150', className)}
        {...props}
    />
)

export const CollapsibleContent: FC<ComponentProps<typeof RadixCollapsible.Content>> = ({ className, ...props }) => (
    <RadixCollapsible.Content
        data-slot='collapsible-content'
        className={cn('overflow-hidden data-[state=closed]:animate-sp-collapsible-up data-[state=open]:animate-sp-collapsible-down', className)}
        {...props}
    />
)
