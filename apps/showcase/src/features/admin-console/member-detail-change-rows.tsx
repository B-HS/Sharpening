import type { FC } from 'react'
import { ADMIN_ROW_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import type { AdminChange } from '@entities/admin-console/admin-console.type'
import { cn } from '@shared/lib/cn'

type MemberDetailChangeRowsProps = {
    changes: readonly AdminChange[]
    hasLastBorder?: boolean
}

export const MemberDetailChangeRows: FC<MemberDetailChangeRowsProps> = ({ changes, hasLastBorder = false }) => (
    <ul>
        {changes.map((change) => (
            <li key={change.id} className={cn(ADMIN_ROW_CLASS.double, 'md:h-9', hasLastBorder && 'last:border-b')}>
                <div className='flex min-w-0 flex-1 flex-col-reverse justify-center px-3 md:flex-row md:items-center md:justify-start md:gap-3'>
                    <div className='flex shrink-0 items-center gap-2 text-2xs leading-4 text-muted-foreground md:gap-3'>
                        <time className='font-mono tabular-nums md:w-28'>{change.occurredAt}</time>
                        <span className='truncate md:w-14'>{change.actor}</span>
                    </div>
                    <p className='min-w-0 truncate leading-4 text-foreground tabular-nums md:flex-1' title={change.summary}>
                        {change.summary}
                    </p>
                </div>
            </li>
        ))}
    </ul>
)
