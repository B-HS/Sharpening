'use client'

import { startTransition, useState, useTransition, type FC, type ReactNode } from 'react'
import { formatAdminDateTime } from '@entities/admin-console/admin-format'
import { updateOverviewState, useOverviewState } from '@features/admin-console/overview-state.client'
import { OverviewStoreContext, type OverviewStoreValue } from '@features/admin-console/overview-store-context.client'

const AGGREGATION_DURATION_MS = 600

type OverviewStoreProviderProps = {
    children: ReactNode
}

export const OverviewStoreProvider: FC<OverviewStoreProviderProps> = ({ children }) => {
    const [viewState, setViewState] = useState<OverviewStoreValue['viewState']>('ready')
    const [isAggregating, startAggregation] = useTransition()

    const { period, aggregatedAt } = useOverviewState()

    const setPeriod: OverviewStoreValue['setPeriod'] = (next) => updateOverviewState({ period: next })

    const runAggregation = () => {
        if (isAggregating) {
            return
        }

        setViewState((prev) => (prev === 'ready' ? prev : 'loading'))
        startAggregation(async () => {
            await new Promise((resolve) => setTimeout(resolve, AGGREGATION_DURATION_MS))
            updateOverviewState({ aggregatedAt: formatAdminDateTime(new Date()) })
            startTransition(() => setViewState('ready'))
        })
    }

    return (
        <OverviewStoreContext value={{ period, aggregatedAt, isAggregating, viewState, setPeriod, setViewState, runAggregation }}>
            {children}
        </OverviewStoreContext>
    )
}
