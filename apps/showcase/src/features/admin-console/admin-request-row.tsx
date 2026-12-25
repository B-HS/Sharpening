import type { FC } from 'react'
import { ADMIN_ROW_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import type { AdminRequest } from '@entities/admin-console/admin-console.type'
import { AdminStatusCode } from '@features/admin-console/admin-status-code'
import { cn } from '@shared/lib/cn'

const TIME_LENGTH = 5

type AdminRequestRowProps = {
    request: AdminRequest
    timeClassName?: string
    className?: string
}

export const AdminRequestRow: FC<AdminRequestRowProps> = ({ request, timeClassName, className }) => {
    const { method, path, statusCode, durationMs, occurredAt } = request

    return (
        <li className={cn(ADMIN_ROW_CLASS.single, className)}>
            <div className='flex min-w-0 flex-1 items-center gap-2 px-3 font-mono text-2xs leading-normal tabular-nums'>
                <span className='w-11 shrink-0 text-muted-foreground'>{method}</span>
                <span title={path} className='min-w-0 flex-1 truncate'>
                    {path}
                </span>
                <AdminStatusCode statusCode={statusCode} />
                <span className={cn('w-14 shrink-0 text-end', durationMs === 0 && 'text-muted-foreground')}>
                    {durationMs.toLocaleString('ko-KR')}ms
                </span>
                <time dateTime={occurredAt.replace(' ', 'T')} className={cn('w-10 shrink-0 text-end text-muted-foreground', timeClassName)}>
                    {occurredAt.slice(-TIME_LENGTH)}
                </time>
            </div>
        </li>
    )
}
