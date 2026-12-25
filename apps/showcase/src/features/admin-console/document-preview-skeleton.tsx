import type { FC } from 'react'
import { ADMIN_HEAD_BAR_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { ADMIN_DOCUMENT_KIND_LABEL } from '@entities/admin-console/admin-console.constant'
import type { AdminDocumentValues } from '@entities/admin-console/admin-console.schema'
import { cn } from '@shared/lib/cn'
import { Markdown } from '@shared/ui/markdown'
import { Skeleton } from '@shared/ui/skeleton'

type DocumentPreviewSkeletonProps = {
    values: AdminDocumentValues
}

export const DocumentPreviewSkeleton: FC<DocumentPreviewSkeletonProps> = ({ values }) => (
    <div className='flex min-w-0 flex-1 flex-col'>
        <div className={cn(ADMIN_HEAD_BAR_CLASS, 'items-center px-3')}>
            <Skeleton className='h-3 w-48' />
            <Skeleton className='h-3 w-12' />
        </div>
        <div className='mx-auto flex w-full max-w-4xl flex-1 flex-col border-border bg-card 2xl:border-x'>
            <div className='flex flex-col gap-3 border-b border-border p-4 md:p-6'>
                <Skeleton className='w-fit text-2xl font-semibold tracking-tight'>
                    <span className='invisible'>{values.title}</span>
                </Skeleton>
                <div className='flex flex-wrap gap-1.5'>
                    {[ADMIN_DOCUMENT_KIND_LABEL[values.kind], ...values.tags].map((label, index) => (
                        <Skeleton key={`badge-${index + 1}`} className='h-5 border border-transparent px-1.5 text-2xs font-medium'>
                            <span className='invisible'>{label}</span>
                        </Skeleton>
                    ))}
                </div>
            </div>
            <div className='flex flex-1 flex-col p-4 md:p-6'>
                <Skeleton className='min-h-36 flex-1 md:min-h-32'>
                    <Markdown content={values.body} className='invisible' />
                </Skeleton>
            </div>
        </div>
    </div>
)
