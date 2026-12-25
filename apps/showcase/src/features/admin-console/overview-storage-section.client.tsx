'use client'

import Link from 'next/link'
import type { FC } from 'react'
import { ADMIN_ROW_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { ADMIN_ROUTE } from '@entities/admin-console/admin-console.constant'
import { useCurrentMembers } from '@features/admin-console/members-current.client'
import { resetMembersFilters } from '@features/admin-console/members-list-state.client'
import { getStorageRate, getStorageTone } from '@features/admin-console/members-storage'
import { OverviewFootLink } from '@features/admin-console/overview-foot-link.client'
import { OVERVIEW_ROW } from '@features/admin-console/overview-row.constant'
import { OverviewSection } from '@features/admin-console/overview-section.client'
import { cn } from '@shared/lib/cn'
import { Marker } from '@shared/ui/marker'
import { Progress } from '@shared/ui/progress'

export const OverviewStorageSection: FC = () => {
    const members = useCurrentMembers()

    return (
        <OverviewSection
            id='storage'
            title='한도에 가까운 회원'
            emptyTitle='회원이 없습니다'
            note='한도 대비'
            foot={<OverviewFootLink href={ADMIN_ROUTE.members} label='회원 전체 보기' count={members.length} onClick={resetMembersFilters} />}
            skeletonCells={['w-20 @md:me-32', OVERVIEW_ROW.skeletonProgressClassName, 'w-24', 'w-12']}>
            {members
                .toSorted((left, right) => getStorageRate(right) - getStorageRate(left))
                .slice(0, OVERVIEW_ROW.count)
                .map((member) => {
                    const rate = getStorageRate(member)
                    const tone = getStorageTone(rate)

                    return (
                        <li key={member.id} className={ADMIN_ROW_CLASS.single}>
                            <Link href={`${ADMIN_ROUTE.members}/${member.id}`} className={OVERVIEW_ROW.linkClassName}>
                                <span title={member.name} className='w-20 shrink-0 truncate leading-normal font-medium @md:w-52'>
                                    {member.name}
                                </span>
                                <Progress
                                    value={member.storageUsedGb}
                                    max={member.storageLimitGb}
                                    aria-label={`${member.name} 저장 용량`}
                                    className={OVERVIEW_ROW.progressClassName}
                                />
                                <span className={cn(OVERVIEW_ROW.numberClassName, 'w-24 text-muted-foreground')}>
                                    {member.storageUsedGb} / {member.storageLimitGb}GB
                                </span>
                                {tone ? (
                                    <Marker tone={tone} label={`${rate}%`} className='w-12 shrink-0 justify-end font-mono' />
                                ) : (
                                    <span className={cn(OVERVIEW_ROW.numberClassName, 'w-12', rate === 0 && 'text-muted-foreground')}>{rate}%</span>
                                )}
                            </Link>
                        </li>
                    )
                })}
        </OverviewSection>
    )
}
