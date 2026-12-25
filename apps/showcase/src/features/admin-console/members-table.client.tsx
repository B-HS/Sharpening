'use client'

import Link from 'next/link'
import { PanelRight } from 'lucide-react'
import { useState, type FC, type ReactNode } from 'react'
import { ADMIN_TABLE_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import {
    ADMIN_MEMBER_ROLE_LABEL,
    ADMIN_MEMBER_STATUS_LABEL,
    ADMIN_MEMBER_STATUS_TONE,
    ADMIN_ROUTE,
} from '@entities/admin-console/admin-console.constant'
import type { AdminMember } from '@entities/admin-console/admin-console.type'
import { AdminSortHead } from '@features/admin-console/admin-sort-head.client'
import { MemberQuickView } from '@features/admin-console/member-quick-view.client'
import { getStorageRate, getStorageTone } from '@features/admin-console/members-storage'
import { useMembersStore, type MembersSortKey } from '@features/admin-console/members-store-context.client'
import { cn } from '@shared/lib/cn'
import { Badge } from '@shared/ui/badge'
import { Button } from '@shared/ui/button'
import { Marker } from '@shared/ui/marker'
import { Skeleton } from '@shared/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@shared/ui/table'

const SKELETON_ROW_IDS = Array.from({ length: 15 }, (_, index) => `skeleton-${index + 1}`)

type MembersColumn = {
    key: MembersSortKey
    header: string
    className?: string
    cellClassName?: string
    isEndAligned?: boolean
    skeletonClassName: string
    render: (member: AdminMember) => ReactNode
}

const COLUMNS: readonly MembersColumn[] = [
    {
        key: 'name',
        header: '이름',
        className: 'lg:w-28 xl:w-auto 2xl:w-58 4xl:w-72',
        cellClassName: 'px-0',
        skeletonClassName: 'w-20',
        render: ({ id, name }) => (
            <Link
                href={`${ADMIN_ROUTE.members}/${id}`}
                title={name}
                className='flex h-full items-center px-3 font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset'>
                <span className='min-w-0 truncate leading-normal'>{name}</span>
            </Link>
        ),
    },
    {
        key: 'email',
        header: '이메일',
        className: 'max-lg:hidden 4xl:w-72',
        cellClassName: 'text-muted-foreground',
        skeletonClassName: 'w-36',
        render: ({ email }) => (
            <span title={email} className='block truncate leading-normal'>
                {email}
            </span>
        ),
    },
    {
        key: 'role',
        header: '역할',
        className: 'w-22 max-sm:hidden',
        skeletonClassName: 'w-12',
        render: ({ role }) => <Badge variant='outline'>{ADMIN_MEMBER_ROLE_LABEL[role]}</Badge>,
    },
    {
        key: 'status',
        header: '상태',
        className: 'w-18 xl:w-24',
        skeletonClassName: 'w-10',
        render: ({ status }) => <Marker tone={ADMIN_MEMBER_STATUS_TONE[status]} label={ADMIN_MEMBER_STATUS_LABEL[status]} className='flex' />,
    },
    {
        key: 'joinedOn',
        header: '가입일',
        className: 'w-32 max-3xl:hidden',
        cellClassName: 'font-mono text-2xs text-muted-foreground',
        skeletonClassName: 'w-20',
        render: ({ joinedOn }) => joinedOn,
    },
    {
        key: 'lastSeenAt',
        header: '마지막 접속',
        className: 'w-33 max-lg:hidden xl:w-40',
        cellClassName: 'text-2xs text-muted-foreground',
        skeletonClassName: 'w-28',
        render: ({ lastSeenAt }) => (lastSeenAt === null ? '접속 없음' : <span className='font-mono'>{lastSeenAt}</span>),
    },
    {
        key: 'storageUsedGb',
        header: '저장 용량',
        className: 'w-40 max-3xl:hidden',
        cellClassName: 'font-mono text-2xs',
        isEndAligned: true,
        skeletonClassName: 'w-24',
        render: ({ storageUsedGb, storageLimitGb }) => {
            const rate = getStorageRate({ storageUsedGb, storageLimitGb })
            const tone = getStorageTone(rate)

            return (
                <span className={cn('inline-flex items-center gap-2', storageUsedGb === 0 && 'text-muted-foreground')}>
                    {tone && <Marker tone={tone} label={`${rate}%`} />}
                    <span>
                        {storageUsedGb} / {storageLimitGb}GB
                    </span>
                </span>
            )
        },
    },
    {
        key: 'monthlyRequests',
        header: '이번 달 요청',
        className: 'w-28 xl:max-2xl:w-36 4xl:w-36',
        cellClassName: 'font-mono text-2xs',
        isEndAligned: true,
        skeletonClassName: 'w-12',
        render: ({ monthlyRequests }) => (
            <span className={monthlyRequests === 0 ? 'text-muted-foreground' : undefined}>{monthlyRequests.toLocaleString('ko-KR')}</span>
        ),
    },
]

type MembersTableProps = {
    isLoading?: boolean
}

export const MembersTable: FC<MembersTableProps> = ({ isLoading = false }) => {
    const [quickViewMember, setQuickViewMember] = useState<AdminMember | null>(null)
    const [isQuickViewOpen, setIsQuickViewOpen] = useState(false)

    const { pagedMembers, sort, toggleSort } = useMembersStore()

    const handleQuickViewOpen = (member: AdminMember) => {
        setQuickViewMember(member)
        setIsQuickViewOpen(true)
    }

    return (
        <div aria-busy={isLoading} className='flex shrink-0 grow flex-col overflow-clip'>
            <div className='-mb-px border-b border-border bg-card'>
                <Table aria-label={isLoading ? '회원 목록 불러오는 중' : '회원 목록'} className={cn('table-fixed', ADMIN_TABLE_CLASS)}>
                    <TableHeader>
                        <TableRow>
                            {COLUMNS.map(({ key, header, className, isEndAligned = false }) => (
                                <AdminSortHead
                                    key={key}
                                    direction={sort?.key === key ? sort.direction : null}
                                    onToggle={() => toggleSort(key)}
                                    isEndAligned={isEndAligned}
                                    isDisabled={isLoading}
                                    className={className}>
                                    {header}
                                </AdminSortHead>
                            ))}
                            <TableHead className='w-12 px-0'>
                                <span className='sr-only'>빠른 보기</span>
                            </TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading
                            ? SKELETON_ROW_IDS.map((rowId) => (
                                  <TableRow key={rowId}>
                                      {COLUMNS.map(({ key, className, isEndAligned = false, skeletonClassName }) => (
                                          <TableCell key={key} className={className}>
                                              <Skeleton className={cn('h-3 max-w-full', isEndAligned && 'ms-auto', skeletonClassName)} />
                                          </TableCell>
                                      ))}
                                      <TableCell>
                                          <Skeleton className='mx-auto size-3.5' />
                                      </TableCell>
                                  </TableRow>
                              ))
                            : pagedMembers.map((member) => (
                                  <TableRow key={member.id}>
                                      {COLUMNS.map(({ key, className, cellClassName, isEndAligned = false, render }) => (
                                          <TableCell key={key} className={cn(isEndAligned && 'text-end', className, cellClassName)}>
                                              {render(member)}
                                          </TableCell>
                                      ))}
                                      <TableCell className='px-0'>
                                          <Button
                                              variant='ghost'
                                              size='bar-icon'
                                              aria-label={`${member.name} 빠른 보기`}
                                              onClick={() => handleQuickViewOpen(member)}
                                              className='w-full text-muted-foreground hover:text-foreground'>
                                              <PanelRight />
                                          </Button>
                                      </TableCell>
                                  </TableRow>
                              ))}
                    </TableBody>
                </Table>
            </div>
            {quickViewMember && <MemberQuickView member={quickViewMember} isOpen={isQuickViewOpen} onOpenChange={setIsQuickViewOpen} />}
        </div>
    )
}
