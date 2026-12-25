'use client'

import type { FC } from 'react'
import { ADMIN_ROW_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { ADMIN_SERVICE_USAGES_BY_PERIOD } from '@entities/admin-console/admin-overview.constant'
import { OVERVIEW_ROW } from '@features/admin-console/overview-row.constant'
import { OverviewSection } from '@features/admin-console/overview-section.client'
import { OverviewServicesTotal } from '@features/admin-console/overview-services-total.client'
import { useOverviewStore } from '@features/admin-console/overview-store-context.client'
import { cn } from '@shared/lib/cn'
import { Progress } from '@shared/ui/progress'

export const OverviewServicesSection: FC = () => {
    const { period } = useOverviewStore()

    const services = ADMIN_SERVICE_USAGES_BY_PERIOD[period]
    const requestTotal = services.reduce((total, { requests }) => total + requests, 0)

    return (
        <OverviewSection
            id='services'
            title='서비스별 요청'
            emptyTitle='서비스가 없습니다'
            note={
                <span aria-hidden='true' className='flex gap-2'>
                    <span className='w-14 text-end'>요청</span>
                    <span className='w-12 text-end'>오류율</span>
                    <span className='w-14 text-end'>p95</span>
                </span>
            }
            foot={<OverviewServicesTotal serviceCount={services.length} requestTotal={requestTotal} />}
            skeletonCells={['w-20', OVERVIEW_ROW.skeletonProgressClassName, 'w-14', 'w-12', 'w-14']}>
            {services.map(({ id, service, requests, errorRatePercent, p95Ms }) => (
                <li key={id} className={ADMIN_ROW_CLASS.single}>
                    <div className={OVERVIEW_ROW.className}>
                        <span className='w-20 shrink-0 truncate font-mono text-2xs leading-normal'>{service}</span>
                        <Progress
                            value={requests}
                            max={requestTotal}
                            aria-label={`${service} 요청 비중`}
                            className={OVERVIEW_ROW.progressClassName}
                        />
                        <span className={cn(OVERVIEW_ROW.numberClassName, 'w-14', requests === 0 && 'text-muted-foreground')}>
                            <span className='sr-only'>요청 </span>
                            {requests.toLocaleString('ko-KR')}
                        </span>
                        <span className={cn(OVERVIEW_ROW.numberClassName, 'w-12', errorRatePercent === 0 && 'text-muted-foreground')}>
                            <span className='sr-only'>오류율 </span>
                            {errorRatePercent}%
                        </span>
                        <span className={cn(OVERVIEW_ROW.numberClassName, 'w-14', p95Ms === 0 && 'text-muted-foreground')}>
                            <span className='sr-only'>p95 </span>
                            {p95Ms.toLocaleString('ko-KR')}ms
                        </span>
                    </div>
                </li>
            ))}
        </OverviewSection>
    )
}
