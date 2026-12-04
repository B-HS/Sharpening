'use client'

import { useEffect, type FC, type ReactNode } from 'react'
import { GoToTop } from '@shared/ui/go-to-top'
import { AppToaster } from '@shared/ui/toast'
import { TooltipProvider } from '@shared/ui/tooltip'
import { VirtualScroll } from '@shared/ui/virtual-scroll'

const TOOLTIP_DELAY_MS = 200

type AppProvidersProps = {
    children: ReactNode
}

export const AppProviders: FC<AppProvidersProps> = ({ children }) => {
    useEffect(() => {
        document.documentElement.dataset.hydrated = 'true'
    }, [])

    return (
        <TooltipProvider delayDuration={TOOLTIP_DELAY_MS}>
            {children}
            <VirtualScroll mode='window' orientation='vertical' />
            <GoToTop />
            <AppToaster />
        </TooltipProvider>
    )
}
