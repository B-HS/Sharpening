'use client'

import { X } from 'lucide-react'
import { Dialog as RadixDialog } from 'radix-ui'
import type { ComponentProps, FC } from 'react'
import { COARSE_POINTER_TOUCH_TARGET } from '../internal/touch-target'
import { useOpenerFocus } from '../internal/use-opener-focus'
import { cn } from '../lib/cn'
import type { SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'

const DEFAULT_LABELS: SharpeningLabels['dialog'] = { close: '닫기' }

export const Dialog: FC<ComponentProps<typeof RadixDialog.Root>> = (props) => <RadixDialog.Root data-slot='dialog' {...props} />

export const DialogTrigger: FC<ComponentProps<typeof RadixDialog.Trigger>> = (props) => <RadixDialog.Trigger data-slot='dialog-trigger' {...props} />

export const DialogClose: FC<ComponentProps<typeof RadixDialog.Close>> = (props) => <RadixDialog.Close data-slot='dialog-close' {...props} />

export const DialogContent: FC<
    ComponentProps<typeof RadixDialog.Content> & { hasCloseButton?: boolean; labels?: Partial<SharpeningLabels['dialog']> }
> = ({ className, children, hasCloseButton = true, labels, onOpenAutoFocus, onCloseAutoFocus, ...props }) => {
    const openerFocus = useOpenerFocus({ onOpenAutoFocus, onCloseAutoFocus })
    const text = useLabels('dialog', DEFAULT_LABELS, labels)

    return (
        <RadixDialog.Portal data-slot='dialog-portal'>
            <RadixDialog.Overlay
                data-slot='dialog-overlay'
                className='fixed inset-0 z-50 bg-black/55 data-[state=closed]:animate-sp-fade-out data-[state=open]:animate-sp-fade-in'
            />
            <RadixDialog.Content
                data-slot='dialog-content'
                data-has-close-button={hasCloseButton}
                className={cn(
                    'group/dialog-content fixed inset-0 z-50 m-auto flex h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md flex-col rounded-none border border-border bg-popover text-popover-foreground shadow-xl outline-none data-[state=closed]:animate-sp-overlay-out data-[state=open]:animate-sp-overlay-in',
                    className,
                )}
                {...props}
                {...openerFocus}>
                {children}
                {hasCloseButton && (
                    <RadixDialog.Close
                        data-slot='dialog-close'
                        aria-label={text.close}
                        className={`absolute inset-e-3 top-3 inline-flex size-6 items-center justify-center rounded-[var(--sp-radius-control)] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground ${COARSE_POINTER_TOUCH_TARGET}`}>
                        <X className='size-3.5' />
                    </RadixDialog.Close>
                )}
            </RadixDialog.Content>
        </RadixDialog.Portal>
    )
}

export const DialogHeader: FC<ComponentProps<'div'>> = ({ className, ...props }) => (
    <div
        data-slot='dialog-header'
        className={cn('flex flex-col gap-1 border-b border-border p-4 group-data-[has-close-button=true]/dialog-content:pe-11', className)}
        {...props}
    />
)

export const DialogTitle: FC<ComponentProps<typeof RadixDialog.Title>> = ({ className, ...props }) => (
    <RadixDialog.Title data-slot='dialog-title' className={cn('text-sm font-semibold text-foreground', className)} {...props} />
)

export const DialogDescription: FC<ComponentProps<typeof RadixDialog.Description>> = ({ className, ...props }) => (
    <RadixDialog.Description data-slot='dialog-description' className={cn('text-xs text-muted-foreground', className)} {...props} />
)

export const DialogFooter: FC<ComponentProps<'div'>> = ({ className, ...props }) => (
    <div
        data-slot='dialog-footer'
        className={cn('flex flex-col-reverse gap-2 border-t border-border bg-muted/35 p-3 sm:flex-row sm:items-center sm:justify-end', className)}
        {...props}
    />
)
