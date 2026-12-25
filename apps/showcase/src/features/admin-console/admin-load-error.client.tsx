'use client'

import type { FC, MouseEvent } from 'react'
import { flushSync } from 'react-dom'
import { cn } from '@shared/lib/cn'
import { Alert, AlertDescription, AlertTitle } from '@shared/ui/alert'
import { Button } from '@shared/ui/button'

const PANE_SELECTOR = '[data-slot=admin-pane]'

const focusPane = (pane: HTMLElement) => {
    pane.tabIndex = -1
    pane.addEventListener('blur', () => pane.removeAttribute('tabindex'), { once: true })
    pane.focus({ preventScroll: true })
}

type AdminLoadErrorProps = {
    title: string
    description?: string
    onRetry: () => void
    className?: string
}

export const AdminLoadError: FC<AdminLoadErrorProps> = ({ title, description = '잠시 뒤 다시 시도하세요.', onRetry, className }) => {
    const handleRetry = (event: MouseEvent<HTMLButtonElement>) => {
        const pane = event.currentTarget.closest<HTMLElement>(PANE_SELECTOR)

        flushSync(onRetry)

        if (pane && document.activeElement === document.body) {
            focusPane(pane)
        }
    }

    return (
        <div className={cn('bg-card p-3', className)}>
            <Alert variant='destructive'>
                <AlertTitle>{title}</AlertTitle>
                <AlertDescription>{description}</AlertDescription>
                <div className='mt-2'>
                    <Button type='button' variant='outline' size='sm' onClick={handleRetry}>
                        다시 시도
                    </Button>
                </div>
            </Alert>
        </div>
    )
}
