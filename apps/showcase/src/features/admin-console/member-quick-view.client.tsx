'use client'

import Link from 'next/link'
import type { FC, ReactNode } from 'react'
import { ADMIN_ROW_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import {
    ADMIN_MEMBER_ROLE_LABEL,
    ADMIN_MEMBER_STATUS_LABEL,
    ADMIN_MEMBER_STATUS_TONE,
    ADMIN_ROUTE,
} from '@entities/admin-console/admin-console.constant'
import type { AdminMember } from '@entities/admin-console/admin-console.type'
import { getStorageRate, getStorageTone } from '@features/admin-console/members-storage'
import { Avatar, AvatarFallback } from '@shared/ui/avatar'
import { Badge } from '@shared/ui/badge'
import { Button } from '@shared/ui/button'
import { Marker } from '@shared/ui/marker'
import { Progress } from '@shared/ui/progress'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@shared/ui/sheet'
import { VirtualScroll } from '@shared/ui/virtual-scroll'

type MemberQuickViewProps = {
    member: AdminMember
    isOpen: boolean
    onOpenChange: (isOpen: boolean) => void
}

type MemberProperty = {
    id: string
    label: string
    value: ReactNode
}

export const MemberQuickView: FC<MemberQuickViewProps> = ({ member, isOpen, onOpenChange }) => {
    const storageRate = getStorageRate(member)
    const storageTone = getStorageTone(storageRate)

    const properties: readonly MemberProperty[] = [
        { id: 'id', label: '회원 ID', value: <span className='font-mono text-2xs'>{member.id}</span> },
        { id: 'role', label: '역할', value: <Badge variant='outline'>{ADMIN_MEMBER_ROLE_LABEL[member.role]}</Badge> },
        {
            id: 'status',
            label: '상태',
            value: <Marker tone={ADMIN_MEMBER_STATUS_TONE[member.status]} label={ADMIN_MEMBER_STATUS_LABEL[member.status]} />,
        },
        { id: 'joined', label: '가입일', value: <span className='font-mono text-2xs'>{member.joinedOn}</span> },
        {
            id: 'last-seen',
            label: '마지막 접속',
            value:
                member.lastSeenAt === null ? (
                    <span className='text-muted-foreground'>접속 없음</span>
                ) : (
                    <span className='font-mono text-2xs'>{member.lastSeenAt}</span>
                ),
        },
        {
            id: 'requests',
            label: '이번 달 요청',
            value: (
                <span className={member.monthlyRequests === 0 ? 'font-mono text-2xs text-muted-foreground' : 'font-mono text-2xs'}>
                    {member.monthlyRequests.toLocaleString('ko-KR')}
                </span>
            ),
        },
        {
            id: 'storage',
            label: '저장 용량',
            value: (
                <>
                    {storageTone ? (
                        <Marker tone={storageTone} label={`${storageRate}%`} className='font-mono' />
                    ) : (
                        <Progress
                            value={member.storageUsedGb}
                            max={member.storageLimitGb}
                            aria-label='저장 용량'
                            className='w-16 *:data-[value=0]:hidden'
                        />
                    )}
                    <span className={member.storageUsedGb === 0 ? 'font-mono text-2xs text-muted-foreground' : 'font-mono text-2xs'}>
                        {member.storageUsedGb} / {member.storageLimitGb}GB
                    </span>
                </>
            ),
        },
    ]

    return (
        <Sheet open={isOpen} onOpenChange={onOpenChange}>
            <SheetContent>
                <SheetHeader className='flex-row items-center gap-3 ps-3'>
                    <Avatar>
                        <AvatarFallback>{member.initials}</AvatarFallback>
                    </Avatar>
                    <div className='flex min-w-0 flex-col gap-0.5'>
                        <SheetTitle className='wrap-anywhere'>{member.name}</SheetTitle>
                        <SheetDescription className='wrap-anywhere'>{member.email}</SheetDescription>
                    </div>
                </SheetHeader>
                <VirtualScroll className='flex min-h-0 flex-1 flex-col' viewportClassName='min-h-0 flex-1'>
                    <dl className='border-b border-border'>
                        {properties.map(({ id, label, value }) => (
                            <div key={id} className={ADMIN_ROW_CLASS.property}>
                                <dt className='flex shrink-0 items-center px-3 text-muted-foreground'>{label}</dt>
                                <dd className='flex min-w-0 flex-1 items-center justify-end gap-2 pe-3 tabular-nums'>{value}</dd>
                            </div>
                        ))}
                    </dl>
                </VirtualScroll>
                <SheetFooter className='h-sub-bar shrink-0 items-stretch gap-0 p-0'>
                    <Button asChild size='bar' className='flex-1'>
                        <Link href={`${ADMIN_ROUTE.members}/${member.id}`}>전체 보기</Link>
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    )
}
