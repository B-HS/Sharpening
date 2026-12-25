'use client'

import { createContext, use } from 'react'
import type { AdminOverviewPeriod, AdminViewState } from '@entities/admin-console/admin-console.type'

export type OverviewViewState = Exclude<AdminViewState, 'forbidden'>

export type OverviewStoreValue = {
    period: AdminOverviewPeriod
    aggregatedAt: string
    isAggregating: boolean
    viewState: OverviewViewState
    setPeriod: (period: AdminOverviewPeriod) => void
    setViewState: (viewState: OverviewViewState) => void
    runAggregation: () => void
}

export const OverviewStoreContext = createContext<OverviewStoreValue | null>(null)

export const useOverviewStore = () => {
    const store = use(OverviewStoreContext)

    if (store === null) {
        throw new Error('useOverviewStore 는 OverviewStoreProvider 안에서만 쓸 수 있습니다.')
    }

    return store
}
