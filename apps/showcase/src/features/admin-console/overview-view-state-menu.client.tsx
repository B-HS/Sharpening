'use client'

import type { FC } from 'react'
import { AdminViewStateMenu } from '@features/admin-console/admin-view-state-menu.client'
import { useOverviewStore } from '@features/admin-console/overview-store-context.client'

const VIEW_STATES = ['ready', 'loading', 'error', 'empty'] as const

export const OverviewViewStateMenu: FC = () => {
    const { viewState, setViewState } = useOverviewStore()

    return <AdminViewStateMenu states={VIEW_STATES} value={viewState} onValueChange={setViewState} />
}
