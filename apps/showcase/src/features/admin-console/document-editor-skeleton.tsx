import type { FC, ReactNode } from 'react'
import { ADMIN_HEAD_BAR_CLASS, ADMIN_ROW_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { cn } from '@shared/lib/cn'
import { Skeleton } from '@shared/ui/skeleton'

const PROPERTY_IDS = ['id', 'created', 'updated', 'size', 'author'] as const

type DocumentEditorSkeletonProps = {
    historyCount: number
    children: ReactNode
}

export const DocumentEditorSkeleton: FC<DocumentEditorSkeletonProps> = ({ historyCount, children }) => (
    <div role='status' aria-busy='true' aria-label='문서 불러오는 중' className='flex flex-1 flex-col xl:flex-row'>
        {children}
        <div className='flex shrink-0 flex-col max-xl:border-t max-xl:border-border xl:w-context-panel xl:border-s xl:border-border'>
            <div className='border-b border-border'>
                <div className={cn(ADMIN_HEAD_BAR_CLASS, 'items-center px-3')}>
                    <Skeleton className='h-3 w-10' />
                </div>
                {PROPERTY_IDS.map((id) => (
                    <div key={id} className={cn(ADMIN_ROW_CLASS.property, 'items-center justify-between px-3')}>
                        <Skeleton className='h-3 w-14' />
                        <Skeleton className='h-3 w-24' />
                    </div>
                ))}
            </div>
            <div className='border-border xl:border-b'>
                <div className={cn(ADMIN_HEAD_BAR_CLASS, 'items-center px-3')}>
                    <Skeleton className='h-3 w-16' />
                </div>
                {Array.from({ length: historyCount }, (_, index) => (
                    <div key={`history-${index + 1}`} className={cn(ADMIN_ROW_CLASS.single, 'items-center gap-3 px-3')}>
                        <Skeleton className='h-3 w-27 shrink-0' />
                        <Skeleton className='me-auto h-3 w-24' />
                        <Skeleton className='h-3 w-8 shrink-0' />
                    </div>
                ))}
            </div>
        </div>
    </div>
)
