import type { FC } from 'react'
import { ADMIN_HEAD_BAR_CLASS, ADMIN_ROW_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { cn } from '@shared/lib/cn'
import { Skeleton } from '@shared/ui/skeleton'
import { Typography } from '@shared/ui/typography'
import { MessageDetailLayout } from '@widgets/admin-console/message-detail-layout'

type MessageDetailSkeletonProps = {
    subject: string
    paragraphs: readonly string[]
    attachmentCount: number
}

export const MessageDetailSkeleton: FC<MessageDetailSkeletonProps> = ({ subject, paragraphs, attachmentCount }) => (
    <div role='status' aria-busy='true' aria-label='메시지 본문 불러오는 중' className='flex flex-1 flex-col'>
        <MessageDetailLayout
            subject={subject}
            sender={<Skeleton className='h-3 w-40' />}
            recipients={<Skeleton className='h-3 w-36' />}
            receivedAt={<Skeleton className='h-3 w-31' />}
            body={paragraphs.map((paragraph) => (
                <Typography key={paragraph} asChild variant='doc' className='wrap-anywhere text-transparent select-none'>
                    <div aria-hidden='true'>
                        <Skeleton className='inline'>{paragraph}</Skeleton>
                    </div>
                </Typography>
            ))}>
            {attachmentCount > 0 && (
                <div>
                    <div className={cn(ADMIN_HEAD_BAR_CLASS, 'items-center px-3')}>
                        <Skeleton className='h-3 w-10' />
                    </div>
                    <div>
                        {Array.from({ length: attachmentCount }, (_, index) => (
                            <div key={index} className={cn(ADMIN_ROW_CLASS.single, 'items-center gap-2 px-3 last:border-b')}>
                                <Skeleton className='size-3.5 shrink-0' />
                                <div className='min-w-0 flex-1'>
                                    <Skeleton className='h-3 w-40 max-w-full' />
                                </div>
                                <Skeleton className='h-3 w-12 shrink-0' />
                                <Skeleton className='h-3 w-14 shrink-0' />
                            </div>
                        ))}
                    </div>
                </div>
            )}
            <div className='hidden flex-1 bg-card 3xl:block' />
        </MessageDetailLayout>
    </div>
)
