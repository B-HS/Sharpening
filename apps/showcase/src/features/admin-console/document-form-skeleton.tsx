import type { FC } from 'react'
import { DocumentFormSection } from '@features/admin-console/document-form-section.client'
import { cn } from '@shared/lib/cn'
import { Markdown } from '@shared/ui/markdown'
import { Skeleton } from '@shared/ui/skeleton'

const FIELDS = [
    { id: 'title', className: '@xl:col-span-2' },
    { id: 'slug', className: undefined },
    { id: 'kind', className: undefined },
] as const

type DocumentFormSkeletonProps = {
    body: string
    tags: readonly string[]
}

export const DocumentFormSkeleton: FC<DocumentFormSkeletonProps> = ({ body, tags }) => (
    <div className='flex min-w-0 flex-1 flex-col bg-card 4xl:grid 4xl:grid-cols-3 4xl:grid-rows-[auto_1fr]'>
        <DocumentFormSection title='기본 정보' className='border-b border-border'>
            <div className='grid gap-4 @xl:grid-cols-2'>
                {FIELDS.map(({ id, className }) => (
                    <div key={id} className={cn('flex flex-col gap-1.5', className)}>
                        <Skeleton className='h-3 w-10' />
                        <Skeleton className='h-8' />
                    </div>
                ))}
                <div className='flex items-start gap-3 @xl:col-span-2'>
                    <Skeleton className='h-5 w-9 shrink-0' />
                    <div className='flex min-w-0 flex-col gap-1'>
                        <div className='flex h-5 items-center'>
                            <Skeleton className='h-3 w-8' />
                        </div>
                        <div className='flex h-4 items-center'>
                            <Skeleton className='h-3 w-64' />
                        </div>
                    </div>
                </div>
            </div>
        </DocumentFormSection>
        <DocumentFormSection
            title='본문'
            note='Markdown'
            className='flex-1 border-b border-border 4xl:col-span-2 4xl:col-start-2 4xl:row-span-2 4xl:row-start-1 4xl:border-s 4xl:border-b-0'>
            <Skeleton className='grid min-h-81.5 flex-1 border border-transparent pt-9 pb-8 4xl:grid-cols-2'>
                <p className='invisible min-w-0 p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap 4xl:border-e'>{body}</p>
                <Markdown content={body} className='invisible min-w-0 p-4 max-4xl:hidden' />
            </Skeleton>
        </DocumentFormSection>
        <DocumentFormSection title='분류' className='4xl:col-start-1 4xl:row-start-2'>
            <div className='flex flex-col gap-2 @xl:flex-row @xl:gap-3'>
                <Skeleton className='h-8 @xl:w-64 @xl:shrink-0' />
                {tags.length > 0 && (
                    <div className='flex min-w-0 flex-wrap gap-2'>
                        {tags.map((tag) => (
                            <Skeleton key={tag} className='h-8 px-5 text-xs font-medium'>
                                <span className='invisible'>{tag}</span>
                            </Skeleton>
                        ))}
                    </div>
                )}
            </div>
        </DocumentFormSection>
    </div>
)
