import type { FC, ReactNode } from 'react'
import { ADMIN_HEAD_BAR_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { AdminSkeletonRows } from '@features/admin-console/admin-skeleton-rows'
import { cn } from '@shared/lib/cn'

type AdminSummarySectionProps = {
    id: string
    title: string
    note?: string
    rowCount: number
    rowClassName: string
    skeletonCells: readonly string[]
    isLoading: boolean
    className?: string
    children: ReactNode
}

export const AdminSummarySection: FC<AdminSummarySectionProps> = ({
    id,
    title,
    note,
    rowCount,
    rowClassName,
    skeletonCells,
    isLoading,
    className,
    children,
}) => (
    <section aria-labelledby={id} className={cn('group/summary', className)}>
        <div className={cn(ADMIN_HEAD_BAR_CLASS, 'group-first/summary:box-content group-first/summary:h-8')}>
            <h2 id={id} className='flex items-center px-3 text-xs font-semibold'>
                {title}
            </h2>
            {note && <div className='flex items-center px-3 text-2xs text-muted-foreground'>{note}</div>}
        </div>
        {isLoading ? <AdminSkeletonRows count={rowCount} cells={skeletonCells} rowClassName={rowClassName} /> : <ul>{children}</ul>}
    </section>
)
