import type { FC } from 'react'
import { Button } from '@shared/ui/button'
import { Spinner } from '@shared/ui/spinner'

const SPINNER_CLASSES = ['size-3', 'size-4', 'size-5', 'size-6', 'text-foreground', 'text-signal'] as const

export const SpinnerDemo: FC = () => (
    <div className='flex max-w-3xl flex-col gap-5'>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>크기 · 색상</p>
            <div className='flex flex-wrap items-center gap-4'>
                {SPINNER_CLASSES.map((spinnerClass) => (
                    <div key={spinnerClass} className='flex items-center gap-2'>
                        <Spinner className={spinnerClass} />
                        <span className='font-mono text-2xs text-muted-foreground'>{spinnerClass}</span>
                    </div>
                ))}
            </div>
        </section>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>버튼 안 · 비활성</p>
            <div className='flex flex-wrap items-center gap-2'>
                <Button disabled>
                    <Spinner className='size-3.5 text-current' label='배포 요청 중' />
                    배포 중
                </Button>
                <Button variant='outline' disabled>
                    <Spinner className='size-3.5 text-current' label='저장 중' />
                    저장 중
                </Button>
            </div>
        </section>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>인라인 상태 · label</p>
            <div className='flex h-10 items-stretch border border-border bg-card'>
                <span className='flex min-w-0 flex-1 items-center truncate px-3 text-xs font-semibold text-foreground'>실시간 로그</span>
                <span className='flex items-center gap-1.5 border-s border-border px-3 text-2xs leading-none font-medium text-foreground'>
                    <Spinner className='size-3 text-current' label='로그 수신 중' />
                    LIVE
                </span>
            </div>
        </section>
    </div>
)
