'use client'

import type { FC } from 'react'
import { useMemberDetail } from '@features/admin-console/member-detail-context.client'
import { getStorageRate, getStorageTone } from '@features/admin-console/members-storage'
import { cn } from '@shared/lib/cn'
import { Marker } from '@shared/ui/marker'
import { Progress } from '@shared/ui/progress'

export const MemberDetailStorageFact: FC = () => {
    const { member } = useMemberDetail()

    const rate = getStorageRate(member)
    const tone = getStorageTone(rate)
    const isEmpty = member.storageUsedGb === 0

    return (
        <div className='flex min-w-0 flex-col gap-1 bg-card p-3'>
            <dt className='flex h-4 items-center justify-between gap-2 text-2xs leading-4 text-muted-foreground'>
                <span className='sp-micro-label min-w-0 truncate'>저장 용량</span>
                {tone ? (
                    <Marker tone={tone} label={`${tone === 'destructive' ? '한도 도달' : '한도 임박'} ${rate}%`} className='shrink-0' />
                ) : (
                    <span className='shrink-0 font-mono tabular-nums'>{rate}%</span>
                )}
            </dt>
            <dd className='flex h-5 min-w-0 items-center gap-3'>
                <span className={cn('shrink-0 font-mono text-sm leading-5 font-semibold tabular-nums', isEmpty && 'text-muted-foreground')}>
                    {member.storageUsedGb} / {member.storageLimitGb}GB
                </span>
                <Progress value={member.storageUsedGb} max={member.storageLimitGb} aria-label='저장 용량 사용률' />
            </dd>
        </div>
    )
}
