'use client'

import Link from 'next/link'
import type { FC } from 'react'
import { ADMIN_ROW_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import {
    ADMIN_MEMBER_ROLE_LABEL,
    ADMIN_MEMBER_ROLES,
    ADMIN_MEMBER_STATUS_LABEL,
    ADMIN_MEMBER_STATUS_TONE,
    ADMIN_MEMBER_STATUSES,
    ADMIN_ROUTE,
} from '@entities/admin-console/admin-console.constant'
import type { AdminMember } from '@entities/admin-console/admin-console.type'
import { AdminSummarySection } from '@features/admin-console/admin-summary-section'
import { useMembersStore } from '@features/admin-console/members-store-context.client'
import { OVERVIEW_ROW } from '@features/admin-console/overview-row.constant'
import { cn } from '@shared/lib/cn'
import { Marker } from '@shared/ui/marker'
import { Progress } from '@shared/ui/progress'

const NEVER_SEEN_LABEL = '접속 없음'
const JOINED_ROW_COUNT = 7
const RAIL_ROW_CLASS = cn(ADMIN_ROW_CLASS.single, 'last:border-b')
const COUNT_SKELETON_CELLS = ['w-14', OVERVIEW_ROW.skeletonProgressClassName, 'w-10']
const RANKED_SKELETON_CELLS = [OVERVIEW_ROW.skeletonTitleClassName, 'w-16']

type RankedSection = {
    id: string
    title: string
    note: string
    rowCount: number
    className?: string
    compare: (left: AdminMember, right: AdminMember) => number
    getValue: (member: AdminMember) => string
    isMuted?: (member: AdminMember) => boolean
}

const RANKED_SECTIONS: readonly RankedSection[] = [
    {
        id: 'recently-joined',
        title: '최근 가입',
        note: '가입일',
        rowCount: JOINED_ROW_COUNT,
        compare: (left, right) => right.joinedOn.localeCompare(left.joinedOn),
        getValue: ({ joinedOn }) => joinedOn,
    },
    {
        id: 'most-requests',
        title: '요청이 많은 회원',
        note: '이번 달 요청',
        rowCount: OVERVIEW_ROW.count,
        className: 'max-4xl:hidden',
        compare: (left, right) => right.monthlyRequests - left.monthlyRequests,
        getValue: ({ monthlyRequests }) => monthlyRequests.toLocaleString('ko-KR'),
        isMuted: ({ monthlyRequests }) => monthlyRequests === 0,
    },
    {
        id: 'long-unseen',
        title: '오래 접속하지 않은 회원',
        note: '마지막 접속',
        rowCount: OVERVIEW_ROW.count,
        className: 'max-4xl:hidden',
        compare: (left, right) => (left.lastSeenAt ?? '').localeCompare(right.lastSeenAt ?? ''),
        getValue: ({ lastSeenAt }) => lastSeenAt ?? NEVER_SEEN_LABEL,
        isMuted: ({ lastSeenAt }) => lastSeenAt === null,
    },
]

export const MembersRail: FC = () => {
    const { members, viewState } = useMembersStore()

    const isLoading = viewState === 'loading'

    const renderCount = (label: string, count: number) => (
        <>
            <Progress value={count} max={members.length} aria-label={`${label} 비중`} className={OVERVIEW_ROW.progressClassName} />
            <span className={cn(OVERVIEW_ROW.numberClassName, 'w-10', count === 0 && 'text-muted-foreground')}>{count}</span>
        </>
    )

    return (
        <aside aria-label='회원 요약' className='hidden w-context-panel shrink-0 flex-col overflow-clip bg-card 2xl:flex 4xl:w-120'>
            <div className='-mb-px'>
                <AdminSummarySection
                    id='members-roles'
                    title='역할별 인원'
                    rowCount={ADMIN_MEMBER_ROLES.length}
                    rowClassName={RAIL_ROW_CLASS}
                    skeletonCells={COUNT_SKELETON_CELLS}
                    isLoading={isLoading}>
                    {ADMIN_MEMBER_ROLES.map((role) => (
                        <li key={role} className={RAIL_ROW_CLASS}>
                            <div className={OVERVIEW_ROW.className}>
                                <span className='w-14 shrink-0 leading-normal'>{ADMIN_MEMBER_ROLE_LABEL[role]}</span>
                                {renderCount(ADMIN_MEMBER_ROLE_LABEL[role], members.filter((member) => member.role === role).length)}
                            </div>
                        </li>
                    ))}
                </AdminSummarySection>
                <AdminSummarySection
                    id='members-statuses'
                    title='상태별 인원'
                    rowCount={ADMIN_MEMBER_STATUSES.length}
                    rowClassName={RAIL_ROW_CLASS}
                    skeletonCells={COUNT_SKELETON_CELLS}
                    isLoading={isLoading}>
                    {ADMIN_MEMBER_STATUSES.map((status) => (
                        <li key={status} className={RAIL_ROW_CLASS}>
                            <div className={OVERVIEW_ROW.className}>
                                <Marker tone={ADMIN_MEMBER_STATUS_TONE[status]} label={ADMIN_MEMBER_STATUS_LABEL[status]} className='w-14 shrink-0' />
                                {renderCount(ADMIN_MEMBER_STATUS_LABEL[status], members.filter((member) => member.status === status).length)}
                            </div>
                        </li>
                    ))}
                </AdminSummarySection>
                {RANKED_SECTIONS.map(({ id, title, note, rowCount, className, compare, getValue, isMuted }) => (
                    <AdminSummarySection
                        key={id}
                        id={`members-${id}`}
                        title={title}
                        note={note}
                        rowCount={rowCount}
                        rowClassName={RAIL_ROW_CLASS}
                        skeletonCells={RANKED_SKELETON_CELLS}
                        isLoading={isLoading}
                        className={className}>
                        {members
                            .toSorted(compare)
                            .slice(0, rowCount)
                            .map((member) => (
                                <li key={member.id} className={RAIL_ROW_CLASS}>
                                    <Link href={`${ADMIN_ROUTE.members}/${member.id}`} className={OVERVIEW_ROW.linkClassName}>
                                        <span title={member.name} className={cn(OVERVIEW_ROW.titleClassName, 'font-medium')}>
                                            {member.name}
                                        </span>
                                        <span className={cn(OVERVIEW_ROW.numberClassName, isMuted?.(member) && 'font-sans text-muted-foreground')}>
                                            {getValue(member)}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                    </AdminSummarySection>
                ))}
            </div>
        </aside>
    )
}
