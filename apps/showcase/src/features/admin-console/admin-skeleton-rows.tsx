import type { FC } from 'react'
import { ADMIN_ROW_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { OVERVIEW_ROW } from '@features/admin-console/overview-row.constant'
import { cn } from '@shared/lib/cn'
import { Skeleton } from '@shared/ui/skeleton'

type AdminSkeletonRowsProps = {
    count: number
    cells: readonly string[]
    rowClassName?: string
}

export const AdminSkeletonRows: FC<AdminSkeletonRowsProps> = ({ count, cells, rowClassName }) => (
    <div aria-hidden='true'>
        {Array.from({ length: count }, (_, rowIndex) => (
            <div key={`skeleton-${rowIndex + 1}`} className={cn(ADMIN_ROW_CLASS.single, rowClassName)}>
                <div className={OVERVIEW_ROW.className}>
                    {cells.map((cellClassName, cellIndex) => (
                        <Skeleton key={`cell-${cellIndex + 1}`} className={cn('h-3 shrink-0', cellClassName)} />
                    ))}
                </div>
            </div>
        ))}
    </div>
)
