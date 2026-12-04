'use client'

import { AlertDialog as RadixAlertDialog } from 'radix-ui'
import type { ComponentProps, FC } from 'react'
import { useOpenerFocus } from '../internal/use-opener-focus'
import { cn } from '../lib/cn'
import { buttonVariants } from './button'

export const AlertDialog: FC<ComponentProps<typeof RadixAlertDialog.Root>> = (props) => <RadixAlertDialog.Root data-slot='alert-dialog' {...props} />

export const AlertDialogTrigger: FC<ComponentProps<typeof RadixAlertDialog.Trigger>> = (props) => (
    <RadixAlertDialog.Trigger data-slot='alert-dialog-trigger' {...props} />
)

export const AlertDialogContent: FC<ComponentProps<typeof RadixAlertDialog.Content>> = ({
    className,
    onOpenAutoFocus,
    onCloseAutoFocus,
    ...props
}) => {
    const openerFocus = useOpenerFocus({ onOpenAutoFocus, onCloseAutoFocus })

    return (
        <RadixAlertDialog.Portal data-slot='alert-dialog-portal'>
            <RadixAlertDialog.Overlay
                data-slot='alert-dialog-overlay'
                className='fixed inset-0 z-50 bg-black/55 data-[state=closed]:animate-sp-fade-out data-[state=open]:animate-sp-fade-in'
            />
            <RadixAlertDialog.Content
                data-slot='alert-dialog-content'
                className={cn(
                    'fixed inset-0 z-50 m-auto flex h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md flex-col rounded-none border border-border bg-popover text-popover-foreground shadow-xl outline-none data-[state=closed]:animate-sp-overlay-out data-[state=open]:animate-sp-overlay-in',
                    className,
                )}
                {...props}
                {...openerFocus}
            />
        </RadixAlertDialog.Portal>
    )
}

export const AlertDialogHeader: FC<ComponentProps<'div'>> = ({ className, ...props }) => (
    <div data-slot='alert-dialog-header' className={cn('flex flex-col gap-1 border-b border-border p-4', className)} {...props} />
)

export const AlertDialogTitle: FC<ComponentProps<typeof RadixAlertDialog.Title>> = ({ className, ...props }) => (
    <RadixAlertDialog.Title data-slot='alert-dialog-title' className={cn('text-sm font-semibold text-foreground', className)} {...props} />
)

export const AlertDialogDescription: FC<ComponentProps<typeof RadixAlertDialog.Description>> = ({ className, ...props }) => (
    <RadixAlertDialog.Description
        data-slot='alert-dialog-description'
        className={cn('text-xs leading-relaxed text-muted-foreground', className)}
        {...props}
    />
)

export const AlertDialogFooter: FC<ComponentProps<'div'>> = ({ className, ...props }) => (
    <div
        data-slot='alert-dialog-footer'
        className={cn('flex flex-col-reverse gap-2 border-t border-border bg-muted/35 p-3 sm:flex-row sm:items-center sm:justify-end', className)}
        {...props}
    />
)

export const AlertDialogCancel: FC<ComponentProps<typeof RadixAlertDialog.Cancel>> = ({ className, ...props }) => (
    <RadixAlertDialog.Cancel data-slot='alert-dialog-cancel' className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), className)} {...props} />
)

export const AlertDialogAction: FC<ComponentProps<typeof RadixAlertDialog.Action>> = ({ className, ...props }) => (
    <RadixAlertDialog.Action
        data-slot='alert-dialog-action'
        className={cn(buttonVariants({ variant: 'destructive', size: 'sm' }), className)}
        {...props}
    />
)
