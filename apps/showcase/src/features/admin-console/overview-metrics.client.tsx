'use client'

import { ArrowDown, ArrowUp, Minus } from 'lucide-react'
import type { FC } from 'react'
import { ADMIN_OVERVIEW_PERIOD_LABEL } from '@entities/admin-console/admin-console.constant'
import { ADMIN_OVERVIEW_METRICS } from '@entities/admin-console/admin-overview.constant'
import type { AdminOverviewMetric, AdminOverviewPeriod } from '@entities/admin-console/admin-console.type'
import { useCurrentMembers } from '@features/admin-console/members-current.client'
import { useOverviewStore } from '@features/admin-console/overview-store-context.client'
import { cn } from '@shared/lib/cn'
import { Skeleton } from '@shared/ui/skeleton'

const NUMBER_PATTERN = /[\d,.]+/
const NO_CHANGE = { changeLabel: '변동 없음', trend: 'flat' } as const

const PREVIOUS_MEMBER_TOTAL: Record<AdminOverviewPeriod, { count: number; storageGb: number }> = {
    '24h': { count: 24, storageGb: 833.2 },
    '7d': { count: 23, storageGb: 824.6 },
    '30d': { count: 23, storageGb: 792.9 },
}

const TREND_ICON = {
    up: ArrowUp,
    down: ArrowDown,
    flat: Minus,
} as const

const roundToTenth = (value: number) => Math.round(value * 10) / 10

const toEmptyMetric = (metric: AdminOverviewMetric): AdminOverviewMetric => ({
    ...metric,
    value: 0,
    valueLabel: metric.valueLabel.replace(NUMBER_PATTERN, '0'),
    ...NO_CHANGE,
})

const getChange = (difference: number, unit: string) => {
    if (difference === 0) {
        return NO_CHANGE
    }

    return difference > 0
        ? ({ changeLabel: `+${difference}${unit}`, trend: 'up' } as const)
        : ({ changeLabel: `${difference}${unit}`, trend: 'down' } as const)
}

const toCurrentMetric = (metric: AdminOverviewMetric, total: number, previousTotal: number, unit: string): AdminOverviewMetric => {
    const value = roundToTenth(total)

    return {
        ...metric,
        value,
        valueLabel: metric.valueLabel.replace(NUMBER_PATTERN, value.toLocaleString('ko-KR')),
        ...getChange(roundToTenth(value - previousTotal), unit),
    }
}

const getChangeClass = ({ id, trend }: AdminOverviewMetric) => {
    if (trend === 'flat') {
        return 'text-muted-foreground'
    }

    return id === 'error-rate' && trend === 'up' ? 'text-destructive' : 'text-foreground'
}

export const OverviewMetrics: FC = () => {
    const { period, viewState } = useOverviewStore()

    const members = useCurrentMembers()

    const isLoading = viewState === 'loading'
    const previousTotal = PREVIOUS_MEMBER_TOTAL[period]
    const storageTotalGb = members.reduce((total, { storageUsedGb }) => total + storageUsedGb, 0)
    const currentMetrics = ADMIN_OVERVIEW_METRICS[period].map((metric) => {
        if (metric.id === 'members') {
            return toCurrentMetric(metric, members.length, previousTotal.count, '명')
        }

        return metric.id === 'storage' ? toCurrentMetric(metric, storageTotalGb, previousTotal.storageGb, 'GB') : metric
    })
    const metrics = viewState === 'empty' ? currentMetrics.map(toEmptyMetric) : currentMetrics

    return (
        <section aria-label='지표' aria-busy={isLoading} className='shrink-0 border-b border-border'>
            <dl className='grid grid-cols-2 gap-px bg-border lg:grid-cols-4'>
                {metrics.map((metric) => {
                    const TrendIcon = TREND_ICON[metric.trend]

                    return (
                        <div key={metric.id} className='flex min-w-0 flex-col gap-1 bg-card p-3'>
                            <dt className='sp-micro-label leading-4'>{metric.label}</dt>
                            {isLoading ? (
                                <>
                                    <dd className='flex h-8 items-center'>
                                        <Skeleton className='h-6 w-24' />
                                    </dd>
                                    <dd className='flex h-4 items-center'>
                                        <Skeleton className='h-3 w-32 max-w-full' />
                                    </dd>
                                </>
                            ) : (
                                <>
                                    <dd
                                        className={cn(
                                            'text-2xl leading-8 font-semibold tabular-nums',
                                            metric.value === 0 && 'text-muted-foreground',
                                        )}>
                                        {metric.valueLabel}
                                    </dd>
                                    <dd className='flex min-w-0 items-center gap-1.5 text-2xs leading-4'>
                                        <span
                                            className={cn(
                                                'inline-flex shrink-0 items-center gap-0.5 font-medium tabular-nums',
                                                getChangeClass(metric),
                                            )}>
                                            <TrendIcon aria-hidden='true' className='block size-3 shrink-0' />
                                            {metric.changeLabel}
                                        </span>
                                        <span className='min-w-0 truncate text-muted-foreground tabular-nums'>
                                            직전 {ADMIN_OVERVIEW_PERIOD_LABEL[period]} 대비
                                        </span>
                                    </dd>
                                </>
                            )}
                        </div>
                    )
                })}
            </dl>
        </section>
    )
}
