'use client'

import { ChevronDown } from 'lucide-react'
import { NavigationMenu as RadixNavigationMenu } from 'radix-ui'
import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'

const NAVIGATION_MENU_COLLISION_PADDING_PX = 8

const alignContentWithinViewport = (content: HTMLDivElement | null) => {
    const anchor = content?.offsetParent

    if (!content || !anchor) {
        return
    }

    const anchorRect = anchor.getBoundingClientRect()
    const viewportWidth = document.documentElement.clientWidth
    const anchorStart = getComputedStyle(content).direction === 'rtl' ? viewportWidth - anchorRect.right : anchorRect.left
    const startLimit = NAVIGATION_MENU_COLLISION_PADDING_PX - anchorStart
    const endLimit = viewportWidth - NAVIGATION_MENU_COLLISION_PADDING_PX - content.offsetWidth - anchorStart

    content.style.insetInlineStart = `${Math.max(startLimit, Math.min(0, endLimit))}px`
}

export const NavigationMenu: FC<ComponentProps<typeof RadixNavigationMenu.Root>> = ({ className, children, ...props }) => (
    <RadixNavigationMenu.Root
        data-slot='navigation-menu'
        className={cn('relative z-20 flex h-full max-w-max flex-1 items-stretch', className)}
        {...props}>
        {children}
    </RadixNavigationMenu.Root>
)

export const NavigationMenuList: FC<ComponentProps<typeof RadixNavigationMenu.List>> = ({ className, ...props }) => (
    <RadixNavigationMenu.List data-slot='navigation-menu-list' className={cn('flex h-full list-none items-stretch gap-0', className)} {...props} />
)

export const NavigationMenuItem: FC<ComponentProps<typeof RadixNavigationMenu.Item>> = ({ className, ...props }) => (
    <RadixNavigationMenu.Item data-slot='navigation-menu-item' className={cn('relative flex h-full items-stretch', className)} {...props} />
)

export const NavigationMenuTrigger: FC<ComponentProps<typeof RadixNavigationMenu.Trigger>> = ({ className, children, ...props }) => (
    <RadixNavigationMenu.Trigger
        data-slot='navigation-menu-trigger'
        className={cn(
            'group inline-flex h-full items-center justify-center gap-1.5 rounded-none border-e border-border px-3.5 text-xs leading-none font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:bg-muted/60 hover:text-foreground focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring data-[state=open]:bg-muted data-[state=open]:text-foreground',
            className,
        )}
        {...props}>
        {children}
        <ChevronDown
            className='block size-3 shrink-0 text-muted-foreground transition-transform duration-180 group-data-[state=open]:rotate-180'
            aria-hidden='true'
        />
    </RadixNavigationMenu.Trigger>
)

export const NavigationMenuLink: FC<ComponentProps<typeof RadixNavigationMenu.Link>> = ({ className, ...props }) => (
    <RadixNavigationMenu.Link
        data-slot='navigation-menu-link'
        className={cn(
            'inline-flex h-full items-center justify-center rounded-none border-e border-border px-3.5 text-xs leading-none font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none hover:bg-muted/60 hover:text-foreground focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring data-[active]:bg-muted data-[active]:font-semibold data-[active]:text-foreground',
            className,
        )}
        {...props}
    />
)

export const NavigationMenuContent: FC<ComponentProps<typeof RadixNavigationMenu.Content>> = ({ className, ref, ...props }) => {
    const handleContentRef = (content: HTMLDivElement | null) => {
        alignContentWithinViewport(content)

        if (typeof ref === 'function') {
            return ref(content)
        }

        if (ref) {
            ref.current = content
        }
    }

    return (
        <RadixNavigationMenu.Content
            ref={handleContentRef}
            data-slot='navigation-menu-content'
            className={cn(
                'absolute inset-s-0 top-full z-50 mt-1 min-w-64 rounded-none border border-border bg-popover p-1 text-xs text-popover-foreground shadow-lg data-[state=closed]:animate-sp-overlay-out data-[state=open]:animate-sp-overlay-in [&_[data-slot=navigation-menu-link]]:h-7 [&_[data-slot=navigation-menu-link]]:w-full [&_[data-slot=navigation-menu-link]]:justify-start [&_[data-slot=navigation-menu-link]]:rounded-[var(--sp-radius-control)] [&_[data-slot=navigation-menu-link]]:border-e-0 [&_[data-slot=navigation-menu-link]]:px-2.5',
                className,
            )}
            {...props}
        />
    )
}
