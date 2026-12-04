'use client'

import type { ComponentProps, FC } from 'react'
import { Tabs as RadixTabs } from 'radix-ui'
import { cn } from '../lib/cn'

export const Tabs: FC<ComponentProps<typeof RadixTabs.Root>> = ({ className, ...props }) => (
    <RadixTabs.Root data-slot='tabs' className={cn('flex flex-col', className)} {...props} />
)

export type TabsListProps = ComponentProps<typeof RadixTabs.List> & {
    variant?: 'bar' | 'fitted'
}

export const TabsList: FC<TabsListProps> = ({ className, variant = 'bar', ...props }) => (
    <RadixTabs.List
        data-slot='tabs-list'
        data-variant={variant}
        className={cn(
            'group/tabs-list flex h-9 items-stretch gap-0 overflow-x-auto overflow-y-hidden border-b border-border bg-muted/35 px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
            className,
        )}
        {...props}
    />
)

export const TabsTrigger: FC<ComponentProps<typeof RadixTabs.Trigger>> = ({ className, ...props }) => (
    <RadixTabs.Trigger
        data-slot='tabs-trigger'
        className={cn(
            'inline-flex h-full shrink-0 items-center justify-center gap-1.5 rounded-none border-r border-border px-3.5 text-xs leading-none font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none select-none group-data-[variant=fitted]/tabs-list:flex-1 group-data-[variant=fitted]/tabs-list:last:border-r-0 hover:bg-muted/60 hover:text-foreground rtl:border-r-0 rtl:border-l group-data-[variant=fitted]/tabs-list:rtl:last:border-l-0 focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring data-[state=active]:bg-card data-[state=active]:font-semibold data-[state=active]:text-foreground data-[state=active]:shadow-[inset_0_-1px_0_0_var(--sp-foreground)] [&_svg]:pointer-events-none [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0',
            className,
        )}
        {...props}
    />
)

export const TabsContent: FC<ComponentProps<typeof RadixTabs.Content>> = ({ className, ...props }) => (
    <RadixTabs.Content data-slot='tabs-content' className={cn('focus-visible:-outline-offset-1', className)} {...props} />
)
