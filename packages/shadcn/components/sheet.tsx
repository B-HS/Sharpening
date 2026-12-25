'use client'

import { X } from 'lucide-react'
import { Dialog as RadixDialog } from 'radix-ui'
import type { ComponentProps, FC } from 'react'
import { COARSE_POINTER_TOUCH_TARGET } from '../internal/touch-target'
import { useOpenerFocus } from '../internal/use-opener-focus'
import { cn } from '../lib/cn'
import type { SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'

const DEFAULT_LABELS: SharpeningLabels['sheet'] = { close: '닫기' }

export const Sheet: FC<ComponentProps<typeof RadixDialog.Root>> = (props) => <RadixDialog.Root data-slot='sheet' {...props} />

export const SheetTrigger: FC<ComponentProps<typeof RadixDialog.Trigger>> = (props) => <RadixDialog.Trigger data-slot='sheet-trigger' {...props} />

export const SheetClose: FC<ComponentProps<typeof RadixDialog.Close>> = (props) => <RadixDialog.Close data-slot='sheet-close' {...props} />

const SHEET_SIDE_CLASS = {
    right: 'inset-y-0 right-0 w-80 max-w-[90vw] border-l data-[state=open]:animate-sp-sheet-in-right data-[state=closed]:animate-sp-sheet-out-right',
    left: 'inset-y-0 left-0 w-80 max-w-[90vw] border-r data-[state=open]:animate-sp-sheet-in-left data-[state=closed]:animate-sp-sheet-out-left',
    top: 'inset-x-0 top-0 max-h-[85dvh] border-b data-[state=open]:animate-sp-sheet-in-top data-[state=closed]:animate-sp-sheet-out-top',
    bottom: 'inset-x-0 bottom-0 max-h-[85dvh] border-t data-[state=open]:animate-sp-sheet-in-bottom data-[state=closed]:animate-sp-sheet-out-bottom',
} as const

export type SheetContentProps = ComponentProps<typeof RadixDialog.Content> & {
    side?: keyof typeof SHEET_SIDE_CLASS
    hasCloseButton?: boolean
    labels?: Partial<SharpeningLabels['sheet']>
}

export const SheetContent: FC<SheetContentProps> = ({
    className,
    side = 'right',
    hasCloseButton = true,
    labels,
    children,
    onOpenAutoFocus,
    onCloseAutoFocus,
    ...props
}) => {
    const openerFocus = useOpenerFocus({ onOpenAutoFocus, onCloseAutoFocus })
    const text = useLabels('sheet', DEFAULT_LABELS, labels)

    return (
        <RadixDialog.Portal data-slot='sheet-portal'>
            <RadixDialog.Overlay
                data-slot='sheet-overlay'
                className='fixed inset-0 z-50 bg-black/55 data-[state=closed]:animate-sp-fade-out data-[state=open]:animate-sp-fade-in'
            />
            <RadixDialog.Content
                data-slot='sheet-content'
                data-side={side}
                data-has-close-button={hasCloseButton}
                className={cn(
                    'group/sheet-content fixed z-50 flex flex-col rounded-none border-border bg-popover text-popover-foreground shadow-xl outline-none',
                    SHEET_SIDE_CLASS[side],
                    className,
                )}
                {...props}
                {...openerFocus}>
                {children}
                {hasCloseButton && (
                    <RadixDialog.Close
                        data-slot='sheet-close'
                        aria-label={text.close}
                        className={`absolute inset-e-3 top-3 inline-flex size-6 items-center justify-center rounded-[var(--sp-radius-control)] text-muted-foreground hover:bg-muted hover:text-foreground ${COARSE_POINTER_TOUCH_TARGET}`}>
                        <X className='size-3.5' />
                    </RadixDialog.Close>
                )}
            </RadixDialog.Content>
        </RadixDialog.Portal>
    )
}

export const SheetHeader: FC<ComponentProps<'div'>> = ({ className, ...props }) => (
    <div
        data-slot='sheet-header'
        className={cn('flex flex-col gap-1 border-b border-border p-4 group-data-[has-close-button=true]/sheet-content:pe-11', className)}
        {...props}
    />
)

export const SheetTitle: FC<ComponentProps<typeof RadixDialog.Title>> = ({ className, ...props }) => (
    <RadixDialog.Title data-slot='sheet-title' className={cn('text-sm font-semibold text-foreground', className)} {...props} />
)

export const SheetDescription: FC<ComponentProps<typeof RadixDialog.Description>> = ({ className, ...props }) => (
    <RadixDialog.Description data-slot='sheet-description' className={cn('text-xs text-muted-foreground', className)} {...props} />
)

export const SheetFooter: FC<ComponentProps<'div'>> = ({ className, ...props }) => (
    <div
        data-slot='sheet-footer'
        className={cn('mt-auto flex items-center justify-end gap-2 border-t border-border bg-muted/35 p-3', className)}
        {...props}
    />
)
