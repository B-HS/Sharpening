'use client'

import type { FC } from 'react'
import {
    ADMIN_MEMBER_ROLE_LABEL,
    ADMIN_MEMBER_STATUS_LABEL,
    ADMIN_MEMBER_STATUS_TONE,
    ADMIN_SUSPEND_PERIOD_LABEL,
} from '@entities/admin-console/admin-console.constant'
import { useMemberDetail } from '@features/admin-console/member-detail-context.client'
import { Alert, AlertDescription, AlertTitle } from '@shared/ui/alert'
import { Avatar, AvatarFallback } from '@shared/ui/avatar'
import { Badge } from '@shared/ui/badge'

export const MemberDetailIdentity: FC = () => {
    const { member } = useMemberDetail()
    const { suspension } = member

    return (
        <div className='border-b border-border bg-card'>
            <div className='flex items-center gap-3 p-3'>
                <Avatar className='size-12'>
                    <AvatarFallback className='text-sm'>{member.initials}</AvatarFallback>
                </Avatar>
                <div className='flex min-w-0 flex-1 flex-col gap-1'>
                    <div className='flex flex-wrap items-center gap-x-2 gap-y-1'>
                        <h1 className='min-w-0 text-lg leading-6 font-semibold text-foreground'>{member.name}</h1>
                        <div className='flex shrink-0 items-center gap-1'>
                            <Badge variant='outline'>{ADMIN_MEMBER_ROLE_LABEL[member.role]}</Badge>
                            <Badge variant={ADMIN_MEMBER_STATUS_TONE[member.status]}>{ADMIN_MEMBER_STATUS_LABEL[member.status]}</Badge>
                        </div>
                    </div>
                    <p className='truncate text-xs leading-4 text-muted-foreground'>{member.email}</p>
                </div>
            </div>
            {suspension && (
                <div className='px-3 pb-3'>
                    <Alert variant='destructive'>
                        <AlertTitle className='leading-4 tabular-nums'>이용 정지 · {ADMIN_SUSPEND_PERIOD_LABEL[suspension.period]}</AlertTitle>
                        <AlertDescription className='leading-4 tabular-nums'>
                            <span className='font-mono leading-none'>{suspension.startedAt}</span>부터 · {suspension.reason}
                        </AlertDescription>
                    </Alert>
                </div>
            )}
        </div>
    )
}
