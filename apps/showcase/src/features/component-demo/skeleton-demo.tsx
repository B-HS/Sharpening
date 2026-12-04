import type { FC } from 'react'
import { Skeleton } from '@shared/ui/skeleton'

const ROW_COUNT = 3

const ROW_KEYS = Array.from({ length: ROW_COUNT }, (_, index) => `deployment-row-${index}`)

export const SkeletonDemo: FC = () => (
    <div className='flex max-w-xl flex-col gap-5'>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>텍스트 줄</p>
            <div className='flex flex-col gap-2'>
                <Skeleton className='h-4 w-2/3' />
                <Skeleton className='h-3 w-full' />
                <Skeleton className='h-3 w-4/5' />
            </div>
        </section>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>프로필 · 아이콘 자리</p>
            <div className='flex items-center gap-3'>
                <Skeleton className='size-10 shrink-0' />
                <div className='flex min-w-0 flex-1 flex-col gap-2'>
                    <Skeleton className='h-3.5 w-32 max-w-full' />
                    <Skeleton className='h-3 w-48 max-w-full' />
                </div>
            </div>
        </section>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>목록 로딩 · 결과와 같은 형태</p>
            <div className='flex flex-col border border-border bg-card'>
                {ROW_KEYS.map((key) => (
                    <div key={key} className='flex h-10 items-center gap-3 border-b border-border px-3 last:border-b-0'>
                        <Skeleton className='h-3.5 w-24 shrink-0' />
                        <Skeleton className='h-3.5 min-w-0 flex-1' />
                        <Skeleton className='h-4 w-12 shrink-0' />
                    </div>
                ))}
            </div>
        </section>
    </div>
)
