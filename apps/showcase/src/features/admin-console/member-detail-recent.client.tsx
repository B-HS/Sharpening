'use client'

import { ArrowRight } from 'lucide-react'
import type { FC } from 'react'
import { AdminRequestRow } from '@features/admin-console/admin-request-row'
import { MemberDetailChangeRows } from '@features/admin-console/member-detail-change-rows'
import { useMemberDetail, type MemberDetailTab } from '@features/admin-console/member-detail-context.client'
import { MemberDetailListSection } from '@features/admin-console/member-detail-list-section'
import { cn } from '@shared/lib/cn'
import { Button } from '@shared/ui/button'
import { Empty } from '@shared/ui/empty'

const RECENT_ROW_COUNT = 6

export const MemberDetailRecent: FC = () => {
    const { member, openTab } = useMemberDetail()

    const createFootAction = (tab: MemberDetailTab, label: string, count: number) => (
        <Button
            type='button'
            variant='ghost'
            size='bar-sm'
            disabled={count === 0}
            onClick={() => openTab(tab)}
            className='min-w-0 flex-1 justify-between px-3 text-muted-foreground'>
            <span className='min-w-0 truncate leading-normal'>{label}</span>
            <span className='inline-flex items-center gap-1.5 tabular-nums'>
                {count}
                <ArrowRight />
            </span>
        </Button>
    )

    return (
        <div className='hidden border-b border-border 3xl:block'>
            <div className='grid grid-cols-2 gap-px bg-border'>
                <MemberDetailListSection
                    headingId='member-recent-requests-heading'
                    title='최근 요청'
                    count={member.requests.length}
                    footAction={createFootAction('requests', '요청 전체 보기', member.requests.length)}>
                    {member.requests.length === 0 ? (
                        <Empty title='요청 기록이 없습니다' className='h-54 min-h-0' />
                    ) : (
                        <ul className='min-h-54'>
                            {member.requests.slice(0, RECENT_ROW_COUNT).map((request) => (
                                <AdminRequestRow
                                    key={request.id}
                                    request={request}
                                    className={cn(member.requests.length < RECENT_ROW_COUNT && 'last:border-b')}
                                />
                            ))}
                        </ul>
                    )}
                </MemberDetailListSection>
                <MemberDetailListSection
                    headingId='member-recent-changes-heading'
                    title='최근 변경'
                    count={member.changes.length}
                    footAction={createFootAction('changes', '변경 전체 보기', member.changes.length)}>
                    <MemberDetailChangeRows
                        changes={member.changes.slice(0, RECENT_ROW_COUNT)}
                        hasLastBorder={member.changes.length < RECENT_ROW_COUNT}
                    />
                </MemberDetailListSection>
            </div>
        </div>
    )
}
