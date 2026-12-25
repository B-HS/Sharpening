import type { FC } from 'react'
import {
    ADMIN_FOOT_BAR_CLASS,
    ADMIN_HEAD_BAR_CLASS,
    ADMIN_PANE_COUNT_CLASS,
    ADMIN_ROW_CLASS,
} from '@entities/admin-console/admin-console-layout.constant'
import { MemberDetailSkeletonRow } from '@features/admin-console/member-detail-skeleton-row'
import { cn } from '@shared/lib/cn'
import { Skeleton } from '@shared/ui/skeleton'

type SkeletonList = {
    id: string
    rowCells: readonly string[]
    rowContentClassName?: string
    rowEndCellClassName?: string
    footCells: readonly string[]
    footEndCellClassName?: string
}

type SkeletonListPair = {
    id: string
    rowIds: readonly number[]
    className: string
    gridClassName: string
    lists: readonly SkeletonList[]
}

const FACTS = [
    { id: 'joined', labelCells: ['w-10'], valueCells: ['w-20'] },
    { id: 'last-seen', labelCells: ['w-14'], valueCells: ['w-32'] },
    { id: 'requests', labelCells: ['w-14'], valueCells: ['w-12'] },
    { id: 'storage', labelCells: ['me-auto w-12', 'w-6'], valueCells: ['w-28', 'h-1.5 min-w-0 flex-1'] },
] as const
const TABS = [
    { id: 'requests', label: '요청 기록', countClassName: 'w-[2ch]' },
    { id: 'changes', label: '변경 이력', countClassName: 'w-[1ch]' },
] as const
const ROLE_IDS = ['owner', 'admin', 'editor', 'viewer'] as const
const LIST_HEAD_CELLS = ['w-14', 'w-3'] as const
const LIST_PAIRS: readonly SkeletonListPair[] = [
    {
        id: 'access',
        rowIds: [1, 2, 3, 4],
        className: 'grid',
        gridClassName: 'xl:grid-cols-2',
        lists: [
            {
                id: 'sessions',
                rowCells: ['me-auto w-36 min-w-0 shrink', 'w-10 @max-md:hidden', 'w-28'],
                rowContentClassName: 'gap-3',
                rowEndCellClassName: 'w-11',
                footCells: ['w-24'],
                footEndCellClassName: 'w-20',
            },
            {
                id: 'accounts',
                rowCells: ['w-16', 'me-auto w-40 min-w-0 shrink', 'w-16 @max-sm:hidden', 'w-12'],
                rowContentClassName: 'gap-3',
                footCells: ['w-24'],
            },
        ],
    },
    {
        id: 'recent',
        rowIds: [1, 2, 3, 4, 5, 6],
        className: 'hidden 3xl:block',
        gridClassName: 'grid-cols-2',
        lists: [
            {
                id: 'requests',
                rowCells: ['w-11', 'me-auto w-48 min-w-0 shrink', 'w-10', 'w-14', 'w-10'],
                footCells: ['me-auto w-20', 'w-8'],
            },
            {
                id: 'changes',
                rowCells: ['w-28', 'w-14', 'w-48 min-w-0 shrink'],
                rowContentClassName: 'gap-3',
                footCells: ['me-auto w-20', 'w-8'],
            },
        ],
    },
]
const PROPERTY_IDS = ['id', 'channel', 'email', 'two-factor', 'ip', 'locale', 'time-zone'] as const
const PROPERTY_CELLS = ['me-auto w-12', 'w-16'] as const
const ACTION_IDS = ['suspend', 'delete'] as const
const ACTION_CELLS = ['w-12', 'w-28 min-w-0 shrink'] as const

type MemberDetailSkeletonProps = {
    hasSuspension: boolean
}

export const MemberDetailSkeleton: FC<MemberDetailSkeletonProps> = ({ hasSuspension }) => (
    <div role='status' aria-busy='true' aria-label='회원 정보 불러오는 중' className='flex flex-1 flex-col'>
        <div className='border-b border-border bg-card'>
            <div className='flex items-center gap-3 p-3'>
                <Skeleton className='size-12 shrink-0' />
                <div className='flex min-w-0 flex-col gap-1'>
                    <div className='flex h-6 items-center gap-1'>
                        <Skeleton className='me-1 h-4 w-14' />
                        <Skeleton className='h-5 w-11' />
                        <Skeleton className='h-5 w-9' />
                    </div>
                    <div className='flex h-4 items-center'>
                        <Skeleton className='h-3 w-40' />
                    </div>
                </div>
            </div>
            {hasSuspension && (
                <div className='px-3 pb-3'>
                    <Skeleton className='h-14.5' />
                </div>
            )}
        </div>
        <div className='border-b border-border'>
            <div className='grid grid-cols-2 gap-px bg-border lg:grid-cols-4'>
                {FACTS.map(({ id, labelCells, valueCells }) => (
                    <div key={id} className='flex min-w-0 flex-col gap-1 bg-card py-3'>
                        <MemberDetailSkeletonRow cells={labelCells} className='flex h-4' />
                        <MemberDetailSkeletonRow cells={valueCells} contentClassName='gap-3' className='flex h-5' />
                    </div>
                ))}
            </div>
        </div>
        <div className={cn(ADMIN_HEAD_BAR_CLASS, 'justify-start bg-muted/35 text-xs leading-none')}>
            <span className='flex items-center border-e border-border bg-card px-3.5 font-semibold shadow-[inset_0_-1px_0_0_var(--sp-foreground)]'>
                개요
            </span>
            {TABS.map(({ id, label, countClassName }) => (
                <span key={id} className='flex items-center gap-1.5 border-e border-border px-3.5 font-medium text-muted-foreground'>
                    {label}
                    <Skeleton className={cn(ADMIN_PANE_COUNT_CLASS, 'h-3', countClassName)} />
                </span>
            ))}
        </div>
        <div className='flex flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:grid-rows-[auto_1fr]'>
            <div className='min-w-0 border-b border-border bg-card max-lg:order-last'>
                <MemberDetailSkeletonRow cells={['w-14']} className={ADMIN_HEAD_BAR_CLASS} />
                <div className='grid gap-4 p-3 xl:min-h-56 xl:grid-cols-2'>
                    <div className='flex flex-col justify-between gap-4'>
                        <div className='flex flex-col gap-1.5'>
                            <Skeleton className='h-3 w-5' />
                            <div className='grid gap-2 sm:grid-cols-2'>
                                {ROLE_IDS.map((id) => (
                                    <Skeleton key={id} className='h-9' />
                                ))}
                            </div>
                        </div>
                        <div className='flex flex-col gap-1.5'>
                            <Skeleton className='h-3 w-20' />
                            <Skeleton className='h-8' />
                            <div className='flex h-4 items-center'>
                                <Skeleton className='h-3 w-36' />
                            </div>
                        </div>
                    </div>
                    <div className='flex flex-col gap-1.5'>
                        <div className='flex justify-between'>
                            <Skeleton className='h-3 w-5' />
                            <Skeleton className='h-3 w-12' />
                        </div>
                        <Skeleton className='min-h-20 flex-1' />
                    </div>
                </div>
            </div>
            <div className='min-w-0'>
                {LIST_PAIRS.map(({ id: pairId, rowIds, className, gridClassName, lists }) => (
                    <div key={pairId} className={cn('border-b border-border', className)}>
                        <div className={cn('grid gap-px bg-border', gridClassName)}>
                            {lists.map(({ id, rowCells, rowContentClassName, rowEndCellClassName, footCells, footEndCellClassName }) => (
                                <div key={id} className='@container min-w-0 bg-card'>
                                    <MemberDetailSkeletonRow cells={LIST_HEAD_CELLS} className={ADMIN_HEAD_BAR_CLASS} />
                                    <div>
                                        {rowIds.map((rowId) => (
                                            <MemberDetailSkeletonRow
                                                key={rowId}
                                                cells={rowCells}
                                                contentClassName={rowContentClassName}
                                                endCellClassName={rowEndCellClassName}
                                                className={ADMIN_ROW_CLASS.single}
                                            />
                                        ))}
                                    </div>
                                    <MemberDetailSkeletonRow
                                        cells={footCells}
                                        endCellClassName={footEndCellClassName}
                                        className={ADMIN_FOOT_BAR_CLASS}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
            <div className='lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:w-context-panel lg:border-s lg:border-border'>
                <div className='border-b border-border bg-card'>
                    <MemberDetailSkeletonRow cells={['w-6']} className={ADMIN_HEAD_BAR_CLASS} />
                    {PROPERTY_IDS.map((id) => (
                        <MemberDetailSkeletonRow key={id} cells={PROPERTY_CELLS} className={ADMIN_ROW_CLASS.property} />
                    ))}
                </div>
                <div className='bg-card'>
                    <MemberDetailSkeletonRow cells={['w-24']} className={ADMIN_HEAD_BAR_CLASS} />
                    {ACTION_IDS.map((id) => (
                        <MemberDetailSkeletonRow
                            key={id}
                            cells={ACTION_CELLS}
                            endCellClassName='w-20'
                            className={cn(ADMIN_ROW_CLASS.single, 'last:border-b')}
                        />
                    ))}
                </div>
            </div>
        </div>
    </div>
)
