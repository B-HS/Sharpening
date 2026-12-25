'use client'

import { cloneElement, isValidElement, useEffect, type ComponentProps, type FC, type ReactNode } from 'react'
import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import { Slot } from 'radix-ui'
import { COARSE_POINTER_TOUCH_TARGET } from '../internal/touch-target'
import { cn } from '../lib/cn'
import type { SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'
import { Button } from './button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle } from './sheet'

const DEFAULT_LABELS: SharpeningLabels['sidebar'] = {
    expand: '사이드바 펼치기',
    collapse: '사이드바 접기',
    navigation: '주 메뉴',
    mobileTitle: '메뉴',
    mobileDescription: '모바일 내비게이션 메뉴',
    mobileClose: '닫기',
    mobileNavigation: '모바일 주 메뉴',
}

export type SidebarProps = ComponentProps<'aside'> & {
    isCollapsed?: boolean
    collapsed?: boolean
    onToggle?: () => void
    isMobileOpen?: boolean
    onMobileOpenChange?: (isOpen: boolean) => void
    hasKeyboardShortcut?: boolean
    brand?: ReactNode
    footer?: ReactNode
    labels?: Partial<SharpeningLabels['sidebar']>
}

export const Sidebar: FC<SidebarProps> = ({
    className,
    isCollapsed,
    collapsed = false,
    onToggle,
    isMobileOpen = false,
    onMobileOpenChange,
    hasKeyboardShortcut = false,
    brand,
    footer,
    labels,
    children,
    ...props
}) => {
    const text = useLabels('sidebar', DEFAULT_LABELS, labels)
    const resolvedCollapsed = isCollapsed ?? collapsed

    useEffect(() => {
        if (!hasKeyboardShortcut || !onToggle) {
            return
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'b') {
                event.preventDefault()
                onToggle()
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [hasKeyboardShortcut, onToggle])

    return (
        <>
            <aside
                data-slot='sidebar'
                data-collapsed={resolvedCollapsed}
                className={cn(
                    'hidden shrink-0 flex-col border-e border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-180 ease-standard md:flex',
                    resolvedCollapsed ? 'w-12' : 'w-64',
                    className,
                )}
                {...props}>
                <div data-slot='sidebar-header' className='flex h-sub-bar shrink-0 items-center gap-2 border-b border-sidebar-border px-2'>
                    {onToggle && (
                        <button
                            type='button'
                            onClick={onToggle}
                            aria-label={resolvedCollapsed ? text.expand : text.collapse}
                            className={`relative inline-flex size-8 shrink-0 items-center justify-center rounded-[var(--sp-radius-control)] text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground ${COARSE_POINTER_TOUCH_TARGET}`}>
                            {resolvedCollapsed ? <PanelLeftOpen className='size-4' /> : <PanelLeftClose className='size-4' />}
                        </button>
                    )}
                    {!resolvedCollapsed && <div className='min-w-0 truncate text-sm font-semibold tracking-tight text-foreground'>{brand}</div>}
                </div>
                <nav aria-label={text.navigation} className='flex min-h-0 flex-1 flex-col overflow-y-auto'>
                    {children}
                </nav>
                {footer && <div className='flex h-sub-bar shrink-0 items-center border-t border-sidebar-border'>{footer}</div>}
            </aside>

            {onMobileOpenChange && (
                <Sheet open={isMobileOpen} onOpenChange={onMobileOpenChange}>
                    <SheetContent side='left' hasCloseButton={false} className='w-72 bg-sidebar p-0 text-sidebar-foreground md:hidden'>
                        <SheetHeader className='h-sub-bar shrink-0 flex-row items-center justify-between gap-2 border-b border-sidebar-border py-0 ps-3 pe-0'>
                            <SheetTitle className='min-w-0 truncate text-sm font-semibold tracking-tight text-foreground'>
                                {brand ?? text.mobileTitle}
                            </SheetTitle>
                            <SheetDescription className='sr-only'>{text.mobileDescription}</SheetDescription>
                            <SheetClose asChild>
                                <Button variant='ghost' size='bar-icon' aria-label={text.mobileClose} className='border-s border-sidebar-border'>
                                    <X className='size-4' />
                                </Button>
                            </SheetClose>
                        </SheetHeader>
                        <nav aria-label={text.mobileNavigation} className='flex min-h-0 flex-1 flex-col overflow-y-auto'>
                            {children}
                        </nav>
                        {footer && <div className='flex h-sub-bar shrink-0 items-center border-t border-sidebar-border'>{footer}</div>}
                    </SheetContent>
                </Sheet>
            )}
        </>
    )
}

export type SidebarNavItemProps = ComponentProps<'a'> & {
    isActive?: boolean
    active?: boolean
    isCollapsed?: boolean
    collapsed?: boolean
    icon?: ReactNode
    trailing?: ReactNode
    asChild?: boolean
}

export const SidebarNavItem: FC<SidebarNavItemProps> = ({
    className,
    isActive,
    active = false,
    isCollapsed,
    collapsed = false,
    icon,
    trailing,
    asChild = false,
    children,
    ...props
}) => {
    const resolvedActive = isActive ?? active
    const resolvedCollapsed = isCollapsed ?? collapsed
    const slottedElement = asChild && isValidElement<{ children?: ReactNode }>(children) ? children : null
    const label = slottedElement ? slottedElement.props.children : children
    const isTextTrailing = typeof trailing === 'number' || (typeof trailing === 'string' && trailing !== '')
    const hasTrailing = isTextTrailing || Boolean(trailing && trailing !== true)
    const textLabel = typeof label === 'string' ? label : undefined
    const fallbackLabel = textLabel && isTextTrailing ? `${textLabel}, ${trailing}` : textLabel
    const content = (
        <>
            {icon && <span className='inline-flex shrink-0 items-center justify-center [&>svg]:block [&>svg]:size-4'>{icon}</span>}
            {!resolvedCollapsed && <span className='truncate leading-normal'>{label}</span>}
            {!resolvedCollapsed && hasTrailing && (
                <span
                    className={cn(
                        'ms-auto flex shrink-0 items-center',
                        isTextTrailing && 'font-mono text-2xs tabular-nums',
                        trailing === 0 && 'text-muted-foreground',
                    )}>
                    {trailing}
                </span>
            )}
        </>
    )
    const slotChild = slottedElement ? cloneElement(slottedElement, undefined, content) : children
    const Comp = asChild ? Slot.Root : 'a'

    return (
        <Comp
            data-slot='sidebar-nav-item'
            data-active={resolvedActive}
            aria-current={resolvedActive ? 'page' : undefined}
            aria-label={resolvedCollapsed ? (props['aria-label'] ?? fallbackLabel) : props['aria-label']}
            title={resolvedCollapsed ? (props.title ?? fallbackLabel) : props.title}
            className={cn(
                'flex h-9 items-center gap-2.5 rounded-none px-3 text-xs leading-none font-medium transition-colors focus-visible:-outline-offset-1',
                resolvedActive
                    ? 'bg-sidebar-accent font-semibold text-sidebar-accent-foreground'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground',
                resolvedCollapsed && 'justify-center px-0',
                className,
            )}
            {...props}>
            {asChild ? slotChild : content}
        </Comp>
    )
}
