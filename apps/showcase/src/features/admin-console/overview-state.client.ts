'use client'

import { ADMIN_LAST_AGGREGATED_AT } from '@entities/admin-console/admin-console.constant'
import { createAdminStore } from '@features/admin-console/admin-store.client'
import type { OverviewStoreValue } from '@features/admin-console/overview-store-context.client'

type OverviewState = Pick<OverviewStoreValue, 'period' | 'aggregatedAt'>

export const { updateState: updateOverviewState, useStoreState: useOverviewState } = createAdminStore<OverviewState>({
    period: '24h',
    aggregatedAt: ADMIN_LAST_AGGREGATED_AT,
})
