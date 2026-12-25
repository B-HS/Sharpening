'use client'

import { Toaster as SonnerToaster, type ToasterProps } from 'sonner'
import type { FC } from 'react'
import { COARSE_POINTER_TOUCH_TARGET } from '../internal/touch-target'
import { cn } from '../lib/cn'
import type { SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'

const SONNER_MOBILE_RTL_RIGHT_OFFSET = '[@media(max-width:600px)]:rtl:right-(--mobile-offset-right)!'
const DEFAULT_LABELS: SharpeningLabels['toaster'] = { containerAriaLabel: 'Notifications', close: 'Close toast' }
const DEFAULT_TOAST_OPTIONS: ToasterProps['toastOptions'] = {
    unstyled: true,
    classNames: {
        toast: 'relative flex w-80 flex-row items-center gap-2.5 rounded-[var(--sp-radius-control)] border border-border border-s-4 border-s-primary bg-popover px-3 py-2.5 pe-10 text-xs text-popover-foreground shadow-none [&[data-expanded=false][data-front=false]>*]:opacity-0 [&[data-expanded=false][data-front=false]>*]:pointer-events-none',
        icon: 'relative flex size-4 shrink-0 items-center justify-center text-foreground [&>svg]:block [&>svg]:size-4',
        content: 'flex min-w-0 flex-1 flex-col gap-0.5',
        title: 'text-xs leading-tight font-semibold text-foreground',
        description: 'text-2xs leading-snug text-muted-foreground',
        actionButton:
            'inline-flex h-7 shrink-0 items-center justify-center rounded-[var(--sp-radius-control)] bg-primary px-2.5 text-2xs leading-none font-medium text-primary-foreground',
        cancelButton:
            'inline-flex h-7 shrink-0 items-center justify-center rounded-[var(--sp-radius-control)] border border-border bg-transparent px-2.5 text-2xs leading-none font-medium text-muted-foreground',
        closeButton: `absolute inset-e-2 top-1/2 inline-flex size-5 -translate-y-1/2 items-center justify-center rounded-[var(--sp-radius-control)] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground [&>svg]:block [&>svg]:size-3 ${COARSE_POINTER_TOUCH_TARGET}`,
        success: 'data-[type=success]:border-s-success [&_[data-icon]]:text-success',
        error: 'data-[type=error]:border-s-destructive [&_[data-icon]]:text-destructive',
        warning: 'data-[type=warning]:border-s-warning [&_[data-icon]]:text-warning',
        info: 'data-[type=info]:border-s-ring [&_[data-icon]]:text-ring',
    },
}

export const Toaster: FC<ToasterProps & { labels?: Partial<SharpeningLabels['toaster']> }> = ({
    position = 'bottom-right',
    closeButton = true,
    className,
    containerAriaLabel,
    toastOptions,
    labels,
    ...props
}) => {
    const text = useLabels('toaster', DEFAULT_LABELS, labels, { containerAriaLabel })

    return (
        <SonnerToaster
            position={position}
            closeButton={closeButton}
            className={cn(SONNER_MOBILE_RTL_RIGHT_OFFSET, className)}
            containerAriaLabel={text.containerAriaLabel}
            toastOptions={{ closeButtonAriaLabel: text.close, ...(toastOptions ?? DEFAULT_TOAST_OPTIONS) }}
            {...props}
        />
    )
}

export const AppToaster = Toaster
