import type { FC } from 'react'
import { ADMIN_HEAD_BAR_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { cn } from '@shared/lib/cn'
import { Skeleton } from '@shared/ui/skeleton'

type DocumentJsonSkeletonProps = {
    text: string
}

export const DocumentJsonSkeleton: FC<DocumentJsonSkeletonProps> = ({ text }) => (
    <div className='flex min-w-0 flex-1 flex-col bg-card'>
        <div className={cn(ADMIN_HEAD_BAR_CLASS, 'items-center px-3')}>
            <Skeleton className='h-3 w-10' />
            <Skeleton className='h-3 w-8' />
        </div>
        <div dir='ltr' className='flex min-h-96 flex-1'>
            <div className='w-10 shrink-0 border-e border-border bg-background' />
            <div className='flex min-w-0 flex-1 flex-col p-3'>
                <Skeleton className='flex-1 font-mono text-xs leading-5 break-all whitespace-pre-wrap'>
                    <span className='invisible'>{text}</span>
                </Skeleton>
            </div>
        </div>
    </div>
)
