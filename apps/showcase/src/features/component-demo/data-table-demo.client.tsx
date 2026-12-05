'use client'

import { useState, type FC } from 'react'
import { Badge } from '@shared/ui/badge'
import { Button } from '@shared/ui/button'
import { DataTable, type DataTableColumn } from '@shared/ui/data-table'

type Deployment = {
    id: string
    service: string
    status: 'success' | 'failed' | 'archived'
    durationMs: number
    errorCount: number
}

const DEPLOYMENTS: readonly Deployment[] = [
    { id: 'deploy-1', service: 'api-gateway', status: 'success', durationMs: 64, errorCount: 0 },
    { id: 'deploy-2', service: 'billing-worker', status: 'failed', durationMs: 142, errorCount: 23 },
    { id: 'deploy-3', service: 'media-resizer', status: 'success', durationMs: 18, errorCount: 0 },
    { id: 'deploy-4', service: 'notification-hub', status: 'failed', durationMs: 12, errorCount: 4 },
]

const STATUS_LABEL = { success: '성공', failed: '실패', archived: '보관됨' } as const

const STATUS_VARIANT = { success: 'success', failed: 'destructive', archived: 'secondary' } as const

const FILTERS = [
    { id: 'all', label: '전체' },
    { id: 'failed', label: '실패' },
    { id: 'archived', label: '보관됨' },
] as const

const COLUMNS: readonly DataTableColumn<Deployment>[] = [
    { key: 'service', header: '서비스', isSortable: true },
    { key: 'status', header: '상태', render: (row) => <Badge variant={STATUS_VARIANT[row.status]}>{STATUS_LABEL[row.status]}</Badge> },
    { key: 'durationMs', header: '소요 시간', align: 'right', isSortable: true, render: (row) => `${row.durationMs}ms` },
    {
        key: 'errorCount',
        header: '오류',
        align: 'right',
        isSortable: true,
        render: (row) => <span className={row.errorCount === 0 ? 'text-muted-foreground' : undefined}>{row.errorCount}</span>,
    },
]

export const DataTableDemo: FC = () => {
    const [filterId, setFilterId] = useState<(typeof FILTERS)[number]['id']>('all')

    const visibleRows = filterId === 'all' ? DEPLOYMENTS : DEPLOYMENTS.filter((row) => row.status === filterId)

    return (
        <div className='flex max-w-3xl flex-col gap-5'>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>열 머리글을 눌러 정렬 · 필터 결과가 없으면 빈 메시지</p>
                <div className='min-w-0 border border-border bg-card'>
                    <div className='flex h-9 items-stretch border-b border-border'>
                        {FILTERS.map((filter) => {
                            const count = filter.id === 'all' ? DEPLOYMENTS.length : DEPLOYMENTS.filter((row) => row.status === filter.id).length

                            return (
                                <Button
                                    key={filter.id}
                                    variant={filterId === filter.id ? 'secondary' : 'ghost'}
                                    size='bar'
                                    aria-pressed={filterId === filter.id}
                                    onClick={() => setFilterId(filter.id)}
                                    className='border-e border-border'>
                                    {filter.label}
                                    <span className={count === 0 ? 'text-muted-foreground tabular-nums' : 'tabular-nums'}>{count}</span>
                                </Button>
                            )
                        })}
                    </div>
                    <DataTable columns={COLUMNS} data={visibleRows} emptyMessage='조건에 맞는 배포 기록이 없습니다.' className='border-b-0' />
                </div>
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>데이터 없음 · 기본 메시지</p>
                <div className='min-w-0 border border-border'>
                    <DataTable columns={COLUMNS} data={[]} className='border-b-0' />
                </div>
            </section>
        </div>
    )
}
