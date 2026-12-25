'use client'

import type { FC } from 'react'
import { useOverviewStore } from '@features/admin-console/overview-store-context.client'

export const OverviewAggregatedAt: FC = () => {
    const { aggregatedAt, isAggregating, viewState } = useOverviewStore()

    if (isAggregating) {
        return <span role='status'>집계 중</span>
    }

    if (viewState === 'loading') {
        return <span role='status'>불러오는 중</span>
    }

    if (viewState === 'error') {
        return <span role='status'>불러오지 못함</span>
    }

    return (
        <span role='status'>
            마지막 집계 <span className='font-mono'>{aggregatedAt}</span>
        </span>
    )
}
