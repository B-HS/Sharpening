import type { FC } from 'react'
import { cn } from '@shared/lib/cn'
import { Skeleton } from '@shared/ui/skeleton'

type MemberDetailSkeletonRowProps = {
    cells: readonly string[]
    endCellClassName?: string
    contentClassName?: string
    className: string
}

export const MemberDetailSkeletonRow: FC<MemberDetailSkeletonRowProps> = ({ cells, endCellClassName, contentClassName, className }) => (
    <div className={className}>
        <div className={cn('flex min-w-0 flex-1 items-center gap-2 px-3', contentClassName)}>
            {cells.map((cellClassName, index) => (
                <Skeleton key={`cell-${index + 1}`} className={cn('h-3 shrink-0', cellClassName)} />
            ))}
        </div>
        {endCellClassName && (
            <div className={cn('flex shrink-0 items-center justify-center border-s border-border', endCellClassName)}>
                <Skeleton className='h-3 w-5' />
            </div>
        )}
    </div>
)
