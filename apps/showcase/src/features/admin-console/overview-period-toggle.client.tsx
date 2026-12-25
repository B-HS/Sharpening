'use client'

import type { FC } from 'react'
import { ADMIN_OVERVIEW_PERIOD_LABEL, ADMIN_OVERVIEW_PERIODS } from '@entities/admin-console/admin-console.constant'
import { useOverviewStore } from '@features/admin-console/overview-store-context.client'
import { ToggleGroup, ToggleGroupItem } from '@shared/ui/toggle-group'

export const OverviewPeriodToggle: FC = () => {
    const { period, setPeriod } = useOverviewStore()

    const handlePeriodChange = (next: string) => {
        const nextPeriod = ADMIN_OVERVIEW_PERIODS.find((item) => item === next)

        if (nextPeriod) {
            setPeriod(nextPeriod)
        }
    }

    return (
        <ToggleGroup type='single' variant='flush' value={period} onValueChange={handlePeriodChange} aria-label='집계 기간'>
            {ADMIN_OVERVIEW_PERIODS.map((item) => (
                <ToggleGroupItem key={item} value={item} className='px-3 tabular-nums'>
                    {ADMIN_OVERVIEW_PERIOD_LABEL[item]}
                </ToggleGroupItem>
            ))}
        </ToggleGroup>
    )
}
