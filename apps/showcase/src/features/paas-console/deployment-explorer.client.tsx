'use client'

import { useState, type FC } from 'react'
import { Box, MoreHorizontal } from 'lucide-react'
import { toast } from 'sonner'
import { REGION_OPTIONS } from '@entities/deployment/deployment.constant'
import type { ConsoleViewState, DeploymentEnvironment, DeploymentRecord, WindowRange } from '@entities/deployment/deployment.type'
import { Alert, AlertDescription, AlertTitle } from '@shared/ui/alert'
import { Badge } from '@shared/ui/badge'
import { Button } from '@shared/ui/button'
import { Combobox } from '@shared/ui/combobox'
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from '@shared/ui/context-menu'
import { DataTable, type DataTableColumn } from '@shared/ui/data-table'
import { DatePicker } from '@shared/ui/date-picker'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@shared/ui/dropdown-menu'
import { Empty } from '@shared/ui/empty'
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@shared/ui/pagination'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@shared/ui/select'
import { Skeleton } from '@shared/ui/skeleton'
import { ToggleGroup, ToggleGroupItem } from '@shared/ui/toggle-group'

const PAGE_SIZE = 4

const STATUS_BADGE = {
    healthy: 'success',
    degraded: 'warning',
    building: 'signal',
} as const

type DeploymentExplorerProps = {
    records: readonly DeploymentRecord[]
}

export const DeploymentExplorer: FC<DeploymentExplorerProps> = ({ records }) => {
    const [region, setRegion] = useState('all')
    const [environment, setEnvironment] = useState<'all' | DeploymentEnvironment>('all')
    const [windowRange, setWindowRange] = useState<'all' | WindowRange>('all')
    const [selectedDate, setSelectedDate] = useState<Date>(new Date(2026, 11, 3))
    const [page, setPage] = useState(1)
    const [viewState, setViewState] = useState<ConsoleViewState>('ready')

    const filteredRows = records.filter((row) => {
        const isRegionMatch = region === 'all' || row.region === region
        const isEnvMatch = environment === 'all' || row.environment === environment
        const isWindowMatch = windowRange === 'all' || row.windowRange === windowRange
        return isRegionMatch && isEnvMatch && isWindowMatch
    })

    const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE))
    const currentPage = Math.min(page, totalPages)
    const pagedRows = filteredRows.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

    const handleResetFilters = () => {
        setRegion('all')
        setEnvironment('all')
        setWindowRange('all')
        setPage(1)
        setViewState('ready')
    }

    const handleCopyCommitIds = async () => {
        const summary = pagedRows.map((row) => `${row.service}:${row.commit}`).join(', ')

        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            try {
                await navigator.clipboard.writeText(summary)
                toast.success('현재 페이지 배포 커밋을 클립보드에 복사했습니다.', { description: summary })
                return
            } catch {
                toast.error('클립보드 접근 권한을 확인해 주세요.')
                return
            }
        }

        toast.info('배포 요약을 생성했습니다.', { description: summary })
    }

    const handleWindowChange = (next: string) => {
        if (next === 'all' || next === '1h' || next === '24h' || next === '7d') {
            setWindowRange(next)
            setPage(1)
        }
    }

    const handleEnvironmentChange = (next: string) => {
        if (next === 'all' || next === 'prod' || next === 'staging' || next === 'preview') {
            setEnvironment(next)
            setPage(1)
        }
    }

    const columns: readonly DataTableColumn<DeploymentRecord>[] = [
        { key: 'service', header: 'Service', isSortable: true },
        { key: 'region', header: 'Region', isSortable: true },
        {
            key: 'environment',
            header: 'Env',
            isSortable: true,
            render: (row) => <span className='font-mono text-2xs uppercase'>{row.environment}</span>,
        },
        {
            key: 'status',
            header: 'Status',
            render: (row) => <Badge variant={STATUS_BADGE[row.status]}>{row.status.toUpperCase()}</Badge>,
        },
        {
            key: 'latencyMs',
            header: 'P95 Latency',
            align: 'right',
            isSortable: true,
            render: (row) => <span className='font-mono tabular-nums'>{row.latencyMs}ms</span>,
        },
        {
            key: 'commit',
            header: 'Commit',
            align: 'right',
            render: (row) => <span className='font-mono text-muted-foreground'>{row.commit}</span>,
        },
    ]

    const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1)

    return (
        <div id='deployments' className='flex flex-col'>
            <div className='flex min-h-9 flex-wrap items-stretch border-b border-border bg-card px-0'>
                <Combobox
                    size='bar'
                    options={REGION_OPTIONS}
                    value={region}
                    onChange={(next) => {
                        setRegion(next)
                        setPage(1)
                    }}
                    placeholder='리전 필터'
                    ariaLabel='리전 필터'
                    className='h-9 w-44 border-r border-border'
                />
                <Select value={environment} onValueChange={handleEnvironmentChange}>
                    <SelectTrigger aria-label='배포 환경 선택' className='h-9 w-36 rounded-none border-0 border-r border-border px-3 text-xs'>
                        <SelectValue placeholder='환경' />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value='all'>전체 환경</SelectItem>
                        <SelectItem value='prod'>Production</SelectItem>
                        <SelectItem value='staging'>Staging</SelectItem>
                        <SelectItem value='preview'>Preview</SelectItem>
                    </SelectContent>
                </Select>
                <ToggleGroup
                    type='single'
                    variant='flush'
                    value={windowRange}
                    onValueChange={handleWindowChange}
                    aria-label='집계 시간 창'
                    className='h-9 border-s-0 border-e border-border'>
                    <ToggleGroupItem value='all'>ALL</ToggleGroupItem>
                    <ToggleGroupItem value='1h'>1H</ToggleGroupItem>
                    <ToggleGroupItem value='24h'>24H</ToggleGroupItem>
                    <ToggleGroupItem value='7d'>7D</ToggleGroupItem>
                </ToggleGroup>
                <DatePicker
                    size='bar'
                    value={selectedDate}
                    onChange={setSelectedDate}
                    ariaLabel='배포 기준일'
                    className='h-9 border-r border-border'
                />

                <div className='ml-auto flex h-9 items-stretch'>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant='outline' size='bar' aria-label='상태 시뮬레이션' className='h-9 border-l border-border'>
                                <MoreHorizontal className='size-3.5' />
                                <span>상태 점검</span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='end'>
                            <DropdownMenuLabel>State Triad 전환</DropdownMenuLabel>
                            <DropdownMenuRadioGroup value={viewState} onValueChange={(next) => setViewState(next as ConsoleViewState)}>
                                <DropdownMenuRadioItem value='ready'>실데이터 (Ready)</DropdownMenuRadioItem>
                                <DropdownMenuRadioItem value='loading'>로딩 스켈레톤 (Skeleton)</DropdownMenuRadioItem>
                                <DropdownMenuRadioItem value='error'>오류 상태 (Alert + 재시도)</DropdownMenuRadioItem>
                                <DropdownMenuRadioItem value='empty'>빈 상태 (Empty)</DropdownMenuRadioItem>
                            </DropdownMenuRadioGroup>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem onSelect={handleResetFilters}>모든 필터 초기화</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>

                    <Button
                        size='bar'
                        variant='signal'
                        className='h-9 border-l border-border'
                        onClick={() =>
                            toast.info('새 배포 파이프라인이 대기열에 등록되었습니다.', {
                                description: `${selectedDate.toISOString().slice(0, 10)} 기준`,
                            })
                        }>
                        즉시 배포
                    </Button>
                </div>
            </div>

            {viewState === 'loading' && (
                <div role='status' aria-busy='true' aria-label='배포 목록 불러오는 중' className='flex flex-col border-b border-border bg-card'>
                    <div className='flex h-8 items-center gap-3 border-b border-border bg-muted/45 px-3'>
                        <Skeleton className='h-3 w-24' />
                        <Skeleton className='h-3 w-28' />
                        <Skeleton className='ml-auto h-3 w-16' />
                    </div>
                    {[1, 2, 3, 4].map((rowNumber) => (
                        <div key={`skeleton-row-${rowNumber}`} className='flex h-9 items-center gap-3 border-b border-border px-3 last:border-b-0'>
                            <Skeleton className='h-3.5 w-32' />
                            <Skeleton className='h-3.5 w-28' />
                            <Skeleton className='h-4 w-16' />
                            <Skeleton className='ml-auto h-3.5 w-14' />
                        </div>
                    ))}
                </div>
            )}

            {viewState === 'error' && (
                <div className='border-b border-border bg-card p-4'>
                    <Alert variant='destructive'>
                        <AlertTitle>클러스터 배포 상태를 불러오지 못했습니다</AlertTitle>
                        <AlertDescription>관측 게이트웨이 응답 시간이 초과되었습니다. 네트워크 상태를 확인한 뒤 다시 시도하세요.</AlertDescription>
                        <div className='mt-2'>
                            <Button variant='outline' size='xs' onClick={() => setViewState('ready')}>
                                다시 시도
                            </Button>
                        </div>
                    </Alert>
                </div>
            )}

            {(viewState === 'empty' || (viewState === 'ready' && filteredRows.length === 0)) && (
                <Empty
                    icon={<Box className='size-6' />}
                    title='조건에 일치하는 배포 서비스가 없습니다'
                    description='선택한 리전·환경·시간 창 필터에 해당하는 배포가 없습니다.'
                    action={
                        <Button variant='outline' size='sm' onClick={handleResetFilters}>
                            필터 초기화
                        </Button>
                    }
                    className='border-b border-border'
                />
            )}

            {viewState === 'ready' && filteredRows.length > 0 && (
                <ContextMenu>
                    <ContextMenuTrigger>
                        <DataTable columns={columns} data={pagedRows} />
                    </ContextMenuTrigger>
                    <ContextMenuContent>
                        <ContextMenuItem onSelect={() => void handleCopyCommitIds()}>현재 페이지 커밋 복사</ContextMenuItem>
                        <ContextMenuSeparator />
                        <ContextMenuItem onSelect={() => toast.warning('선택 범위 헬스체크를 재요청했습니다.')}>헬스체크 재실행</ContextMenuItem>
                    </ContextMenuContent>
                </ContextMenu>
            )}

            <div className='flex min-h-9 flex-wrap items-stretch justify-between gap-2 border-b border-border bg-card pr-0 pl-3'>
                <span className='flex items-center py-1 text-2xs leading-none text-muted-foreground tabular-nums'>
                    전체 {records.length}개 중 {filteredRows.length}개 일치 · 페이지 {currentPage}/{totalPages}
                </span>
                <Pagination variant='flush' className='ml-auto h-9'>
                    <PaginationContent>
                        <PaginationItem>
                            <PaginationPrevious
                                href={`#page-${Math.max(1, currentPage - 1)}`}
                                aria-disabled={currentPage <= 1}
                                className={currentPage <= 1 ? 'pointer-events-none opacity-40' : undefined}
                                onClick={(event) => {
                                    event.preventDefault()
                                    setPage((prev) => Math.max(1, prev - 1))
                                }}
                            />
                        </PaginationItem>
                        {pageNumbers.map((pageNumber) => (
                            <PaginationItem key={pageNumber}>
                                <PaginationLink
                                    href={`#page-${pageNumber}`}
                                    isActive={pageNumber === currentPage}
                                    onClick={(event) => {
                                        event.preventDefault()
                                        setPage(pageNumber)
                                    }}>
                                    {pageNumber}
                                </PaginationLink>
                            </PaginationItem>
                        ))}
                        <PaginationItem>
                            <PaginationNext
                                href={`#page-${Math.min(totalPages, currentPage + 1)}`}
                                aria-disabled={currentPage >= totalPages}
                                className={currentPage >= totalPages ? 'pointer-events-none opacity-40' : undefined}
                                onClick={(event) => {
                                    event.preventDefault()
                                    setPage((prev) => Math.min(totalPages, prev + 1))
                                }}
                            />
                        </PaginationItem>
                    </PaginationContent>
                </Pagination>
            </div>
        </div>
    )
}
