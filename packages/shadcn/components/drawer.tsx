'use client'

import { useRef, useState, type ComponentProps, type FC, type PointerEvent } from 'react'
import { X } from 'lucide-react'
import { Dialog as RadixDialog } from 'radix-ui'
import { COARSE_POINTER_TOUCH_TARGET } from '../internal/touch-target'
import { useOpenerFocus } from '../internal/use-opener-focus'
import { cn } from '../lib/cn'
import type { SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'

const DRAG_CLOSE_THRESHOLD_PX = 64
const DEFAULT_LABELS: SharpeningLabels['drawer'] = { close: '닫기' }

export const Drawer: FC<ComponentProps<typeof RadixDialog.Root>> = (props) => <RadixDialog.Root data-slot='drawer' {...props} />

export const DrawerTrigger: FC<ComponentProps<typeof RadixDialog.Trigger>> = (props) => <RadixDialog.Trigger data-slot='drawer-trigger' {...props} />

export const DrawerClose: FC<ComponentProps<typeof RadixDialog.Close>> = (props) => <RadixDialog.Close data-slot='drawer-close' {...props} />

export const DrawerContent: FC<ComponentProps<typeof RadixDialog.Content> & { labels?: Partial<SharpeningLabels['drawer']> }> = ({
    className,
    children,
    style,
    labels,
    onOpenAutoFocus,
    onCloseAutoFocus,
    ...props
}) => {
    const startYRef = useRef<number | null>(null)
    const closeButtonRef = useRef<HTMLButtonElement>(null)
    const [dragOffsetY, setDragOffsetY] = useState(0)
    const openerFocus = useOpenerFocus({ onOpenAutoFocus, onCloseAutoFocus })
    const text = useLabels('drawer', DEFAULT_LABELS, labels)

    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
        startYRef.current = event.clientY
        event.currentTarget.setPointerCapture(event.pointerId)
    }

    const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
        if (startYRef.current === null) {
            return
        }

        const delta = Math.max(0, event.clientY - startYRef.current)
        setDragOffsetY(delta)
    }

    const handlePointerEnd = (event: PointerEvent<HTMLDivElement>) => {
        if (startYRef.current === null) {
            return
        }

        const finalDelta = Math.max(0, event.clientY - startYRef.current)
        startYRef.current = null
        setDragOffsetY(0)

        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId)
        }

        if (finalDelta >= DRAG_CLOSE_THRESHOLD_PX) {
            closeButtonRef.current?.click()
        }
    }

    return (
        <RadixDialog.Portal data-slot='drawer-portal'>
            <RadixDialog.Overlay
                data-slot='drawer-overlay'
                className='fixed inset-0 z-50 bg-black/55 data-[state=closed]:animate-sp-fade-out data-[state=open]:animate-sp-fade-in'
            />
            <RadixDialog.Content
                data-slot='drawer-content'
                style={{
                    ...style,
                    transform: dragOffsetY > 0 ? `translateY(${dragOffsetY}px)` : undefined,
                }}
                className={cn(
                    'fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] flex-col rounded-none border-t border-border bg-popover text-popover-foreground shadow-2xl outline-none data-[state=closed]:animate-sp-sheet-out-bottom data-[state=open]:animate-sp-sheet-in-bottom',
                    className,
                )}
                {...props}
                {...openerFocus}>
                <div
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerEnd}
                    onPointerCancel={handlePointerEnd}
                    className='flex cursor-grab touch-none justify-center py-2.5 active:cursor-grabbing'>
                    <span className='h-1 w-10 bg-border' aria-hidden='true' />
                </div>
                {children}
                <RadixDialog.Close
                    ref={closeButtonRef}
                    data-slot='drawer-close'
                    aria-label={text.close}
                    className={`absolute inset-e-3 top-3 inline-flex size-6 items-center justify-center rounded-[var(--sp-radius-control)] text-muted-foreground hover:bg-muted hover:text-foreground ${COARSE_POINTER_TOUCH_TARGET}`}>
                    <X className='size-3.5' />
                </RadixDialog.Close>
            </RadixDialog.Content>
        </RadixDialog.Portal>
    )
}

export const DrawerHeader: FC<ComponentProps<'div'>> = ({ className, ...props }) => (
    <div data-slot='drawer-header' className={cn('flex flex-col gap-1 border-b border-border ps-4 pe-11 pb-3', className)} {...props} />
)

export const DrawerTitle: FC<ComponentProps<typeof RadixDialog.Title>> = ({ className, ...props }) => (
    <RadixDialog.Title data-slot='drawer-title' className={cn('text-sm font-semibold text-foreground', className)} {...props} />
)

export const DrawerDescription: FC<ComponentProps<typeof RadixDialog.Description>> = ({ className, ...props }) => (
    <RadixDialog.Description data-slot='drawer-description' className={cn('text-xs text-muted-foreground', className)} {...props} />
)

export const DrawerFooter: FC<ComponentProps<'div'>> = ({ className, ...props }) => (
    <div
        data-slot='drawer-footer'
        className={cn('flex items-center justify-end gap-2 border-t border-border bg-muted/35 p-3', className)}
        {...props}
    />
)
