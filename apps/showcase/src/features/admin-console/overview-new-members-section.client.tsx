'use client'

import Link from 'next/link'
import type { FC } from 'react'
import { ADMIN_ROW_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { ADMIN_ROUTE } from '@entities/admin-console/admin-console.constant'
import { useCurrentMembers } from '@features/admin-console/members-current.client'
import { resetMembersFilters } from '@features/admin-console/members-list-state.client'
import { OverviewFootLink } from '@features/admin-console/overview-foot-link.client'
import { OVERVIEW_ROW } from '@features/admin-console/overview-row.constant'
import { OverviewSection } from '@features/admin-console/overview-section.client'
import { cn } from '@shared/lib/cn'

export const OverviewNewMembersSection: FC = () => {
    const members = useCurrentMembers()

    return (
        <OverviewSection
            id='new-members'
            title='최근 가입한 회원'
            emptyTitle='회원이 없습니다'
            note='가입일'
            foot={<OverviewFootLink href={ADMIN_ROUTE.members} label='회원 전체 보기' count={members.length} onClick={resetMembersFilters} />}
            skeletonCells={['me-32 w-20', OVERVIEW_ROW.skeletonTitleClassName, 'w-16.5']}
            isWideOnly>
            {members
                .toSorted((left, right) => right.joinedOn.localeCompare(left.joinedOn))
                .slice(0, OVERVIEW_ROW.count)
                .map(({ id, name, email, joinedOn }) => (
                    <li key={id} className={ADMIN_ROW_CLASS.single}>
                        <Link href={`${ADMIN_ROUTE.members}/${id}`} className={OVERVIEW_ROW.linkClassName}>
                            <span title={name} className='w-52 shrink-0 truncate leading-normal font-medium'>
                                {name}
                            </span>
                            <span title={email} className={cn(OVERVIEW_ROW.titleClassName, 'text-muted-foreground')}>
                                {email}
                            </span>
                            <span className={OVERVIEW_ROW.numberClassName}>{joinedOn}</span>
                        </Link>
                    </li>
                ))}
        </OverviewSection>
    )
}
