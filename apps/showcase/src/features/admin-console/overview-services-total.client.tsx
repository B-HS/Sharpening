'use client'

import type { FC } from 'react'
import { OVERVIEW_ROW } from '@features/admin-console/overview-row.constant'
import { useOverviewStore } from '@features/admin-console/overview-store-context.client'
import { cn } from '@shared/lib/cn'
import { Skeleton } from '@shared/ui/skeleton'

type OverviewServicesTotalProps = {
    serviceCount: number
    requestTotal: number
}

export const OverviewServicesTotal: FC<OverviewServicesTotalProps> = ({ serviceCount, requestTotal }) => {
    const { viewState } = useOverviewStore()

    const isEmpty = viewState === 'empty'

    return (
        <div className={cn(OVERVIEW_ROW.className, 'text-2xs text-muted-foreground tabular-nums')}>
            {viewState === 'loading' ? (
                <>
                    <Skeleton className='me-auto h-3 w-16' />
                    <Skeleton className='h-3 w-14 shrink-0' />
                </>
            ) : (
                <>
                    <span className='min-w-0 flex-1 truncate leading-normal'>서비스 {isEmpty ? 0 : serviceCount}개</span>
                    <span className={cn(OVERVIEW_ROW.numberClassName, 'w-14', !isEmpty && 'text-foreground')}>
                        <span className='sr-only'>요청 합계 </span>
                        {(isEmpty ? 0 : requestTotal).toLocaleString('ko-KR')}
                    </span>
                </>
            )}
            <span className='w-12 shrink-0' />
            <span className='w-14 shrink-0' />
        </div>
    )
}
