'use client'

import type { FC, ReactNode } from 'react'
import { ADMIN_FOOT_BAR_CLASS, ADMIN_HEAD_BAR_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { AdminSkeletonRows } from '@features/admin-console/admin-skeleton-rows'
import { OVERVIEW_ROW } from '@features/admin-console/overview-row.constant'
import { useOverviewStore } from '@features/admin-console/overview-store-context.client'
import { cn } from '@shared/lib/cn'
import { Empty } from '@shared/ui/empty'
import { Skeleton } from '@shared/ui/skeleton'

type OverviewSectionProps = {
    id: string
    title: string
    emptyTitle: string
    note: ReactNode
    foot: ReactNode
    skeletonCells: readonly string[]
    hasSummaryNote?: boolean
    isWideOnly?: boolean
    children: ReactNode
}

export const OverviewSection: FC<OverviewSectionProps> = ({
    id,
    title,
    emptyTitle,
    note,
    foot,
    skeletonCells,
    hasSummaryNote = false,
    isWideOnly = false,
    children,
}) => {
    const { viewState } = useOverviewStore()

    const isLoading = viewState === 'loading'
    const isEmpty = viewState === 'empty'

    return (
        <section
            aria-labelledby={`overview-${id}`}
            aria-busy={isLoading}
            className={cn('@container min-w-0 flex-col overflow-clip bg-card', isWideOnly ? 'hidden 4xl:flex' : 'flex')}>
            <div className={ADMIN_HEAD_BAR_CLASS}>
                <h2 id={`overview-${id}`} className='flex items-center px-3 text-xs font-semibold'>
                    {title}
                </h2>
                <div className='flex items-center px-3 text-2xs text-muted-foreground tabular-nums'>
                    {isLoading && hasSummaryNote ? <Skeleton className='h-3 w-16' /> : !isEmpty && note}
                </div>
            </div>
            {isLoading && <AdminSkeletonRows count={OVERVIEW_ROW.count} cells={skeletonCells} />}
            {isEmpty && <Empty title={emptyTitle} className='h-72' />}
            {!isLoading && !isEmpty && <ul className='min-h-72'>{children}</ul>}
            <div className='-mb-px border-b border-border'>
                <div className={ADMIN_FOOT_BAR_CLASS}>{foot}</div>
            </div>
        </section>
    )
}
