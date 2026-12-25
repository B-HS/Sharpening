import type { FC } from 'react'
import { ADMIN_FAILED_STATUS_CODE_MIN } from '@entities/admin-console/admin-console.constant'
import { Badge } from '@shared/ui/badge'

type AdminStatusCodeProps = {
    statusCode: number
}

export const AdminStatusCode: FC<AdminStatusCodeProps> = ({ statusCode }) => (
    <Badge variant={statusCode >= ADMIN_FAILED_STATUS_CODE_MIN ? 'destructive' : 'outline'} className='w-10 shrink-0 justify-center font-mono'>
        {statusCode}
    </Badge>
)
