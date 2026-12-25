'use client'

import type { FC, ReactNode } from 'react'
import { AdminLoadError } from '@features/admin-console/admin-load-error.client'
import { useOverviewStore } from '@features/admin-console/overview-store-context.client'

type OverviewContentProps = {
    children: ReactNode
}

export const OverviewContent: FC<OverviewContentProps> = ({ children }) => {
    const { viewState, runAggregation } = useOverviewStore()

    if (viewState === 'error') {
        return <AdminLoadError title='운영 지표를 불러오지 못했습니다' onRetry={runAggregation} className='flex-1' />
    }

    return children
}
