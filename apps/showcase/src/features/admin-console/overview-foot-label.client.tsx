'use client'

import { ArrowRight } from 'lucide-react'
import type { FC } from 'react'
import { useOverviewStore } from '@features/admin-console/overview-store-context.client'

type OverviewFootLabelProps = {
    label: string
    count?: number
}

export const OverviewFootLabel: FC<OverviewFootLabelProps> = ({ label, count }) => {
    const { viewState } = useOverviewStore()

    const visibleCount = viewState === 'empty' ? 0 : count

    return (
        <>
            <span className='min-w-0 truncate leading-normal'>{label}</span>
            <span className='inline-flex items-center gap-1.5 tabular-nums'>
                {count !== undefined && viewState !== 'loading' && visibleCount}
                <ArrowRight />
            </span>
        </>
    )
}
