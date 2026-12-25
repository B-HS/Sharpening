'use client'

import { useState, type FC } from 'react'
import { ADMIN_FAILED_STATUS_CODE_MIN } from '@entities/admin-console/admin-console.constant'
import { ADMIN_HEAD_BAR_CLASS, ADMIN_TABLE_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { AdminStatusCode } from '@features/admin-console/admin-status-code'
import { useMemberDetail } from '@features/admin-console/member-detail-context.client'
import { cn } from '@shared/lib/cn'
import { Button } from '@shared/ui/button'
import { Empty } from '@shared/ui/empty'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@shared/ui/table'
import { ToggleGroup, ToggleGroupItem } from '@shared/ui/toggle-group'

const REQUEST_FILTERS = ['all', 'failed'] as const
const TIME_LENGTH = 5
const NARROW_CELL_CLASS = 'max-lg:[&_tr>*]:px-1.5 max-lg:[&_tr>*:first-child]:ps-3 max-lg:[&_tr>*:last-child]:pe-3'

export const MemberDetailRequests: FC = () => {
    const [filter, setFilter] = useState<(typeof REQUEST_FILTERS)[number]>('all')

    const { member } = useMemberDetail()
    const failedRequests = member.requests.filter(({ statusCode }) => statusCode >= ADMIN_FAILED_STATUS_CODE_MIN)
    const visibleRequests = filter === 'failed' ? failedRequests : member.requests

    const handleFilterChange = (value: string) => {
        const nextFilter = REQUEST_FILTERS.find((candidate) => candidate === value)

        if (nextFilter) {
            setFilter(nextFilter)
        }
    }

    if (member.requests.length === 0) {
        return <Empty title='요청 기록이 없습니다' className='flex-1' />
    }

    return (
        <section aria-label='요청 기록' className='flex flex-1 flex-col'>
            <div className={ADMIN_HEAD_BAR_CLASS}>
                <ToggleGroup
                    type='single'
                    variant='flush'
                    value={filter}
                    onValueChange={handleFilterChange}
                    aria-label='요청 결과'
                    className='border-s-0 border-e'>
                    <ToggleGroupItem value='all' className='tabular-nums'>
                        전체 {member.requests.length}
                    </ToggleGroupItem>
                    <ToggleGroupItem value='failed' className='tabular-nums'>
                        실패만 {failedRequests.length}
                    </ToggleGroupItem>
                </ToggleGroup>
            </div>
            {visibleRequests.length === 0 ? (
                <Empty
                    title='실패한 요청이 없습니다'
                    action={
                        <Button type='button' variant='outline' size='sm' onClick={() => setFilter('all')}>
                            전체 보기
                        </Button>
                    }
                    className='flex-1'
                />
            ) : (
                <div className='border-b border-border bg-card'>
                    <Table className={cn(ADMIN_TABLE_CLASS, NARROW_CELL_CLASS)}>
                        <TableHeader>
                            <TableRow>
                                <TableHead>상태</TableHead>
                                <TableHead className='max-md:hidden'>메서드</TableHead>
                                <TableHead>경로</TableHead>
                                <TableHead className='text-end'>응답 시간</TableHead>
                                <TableHead className='text-end'>시각</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {visibleRequests.map((request) => (
                                <TableRow key={request.id}>
                                    <TableCell>
                                        <AdminStatusCode statusCode={request.statusCode} />
                                    </TableCell>
                                    <TableCell className='font-mono text-2xs text-muted-foreground max-md:hidden'>{request.method}</TableCell>
                                    <TableCell className='w-full max-w-0 truncate font-mono text-2xs' title={request.path}>
                                        <span className='text-muted-foreground md:hidden'>{request.method} </span>
                                        {request.path}
                                    </TableCell>
                                    <TableCell className={cn('text-end font-mono text-2xs', request.durationMs === 0 && 'text-muted-foreground')}>
                                        {request.durationMs.toLocaleString('ko-KR')}ms
                                    </TableCell>
                                    <TableCell className='text-end font-mono text-2xs text-muted-foreground'>
                                        <time dateTime={request.occurredAt.replace(' ', 'T')}>
                                            <span className='max-md:hidden'>{request.occurredAt.slice(0, -TIME_LENGTH)}</span>
                                            {request.occurredAt.slice(-TIME_LENGTH)}
                                        </time>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}
        </section>
    )
}
