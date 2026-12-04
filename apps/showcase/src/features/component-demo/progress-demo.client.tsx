'use client'

import { useState, type FC } from 'react'
import { Button } from '@shared/ui/button'
import { Progress } from '@shared/ui/progress'

const STATIC_STEPS = [
    { label: '대기 중', value: 0 },
    { label: '빌드', value: 35 },
    { label: '배포', value: 72 },
    { label: '완료', value: 100 },
] as const

const THICKNESS_CLASSES = ['h-1', 'h-1.5', 'h-2.5'] as const

const STAGE_TOTAL = 5

const STAGE_CURRENT = 3

const UPLOAD_STEP = 20

const UPLOAD_TOTAL = 100

export const ProgressDemo: FC = () => {
    const [uploaded, setUploaded] = useState(40)

    const handleAdvance = () => setUploaded((current) => Math.min(UPLOAD_TOTAL, current + UPLOAD_STEP))

    const handleReset = () => setUploaded(0)

    return (
        <div className='flex max-w-xl flex-col gap-5'>
            <section className='flex flex-col gap-3'>
                <p className='text-2xs font-medium text-muted-foreground'>진행률</p>
                {STATIC_STEPS.map(({ label, value }) => (
                    <div key={label} className='flex flex-col gap-1.5'>
                        <div className='flex items-center justify-between gap-2 text-2xs leading-none'>
                            <span className='text-foreground'>{label}</span>
                            <span className={value === 0 ? 'text-muted-foreground tabular-nums' : 'text-foreground tabular-nums'}>{value}%</span>
                        </div>
                        <Progress value={value} aria-label={`${label} 진행률`} />
                    </div>
                ))}
            </section>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>두께 · className</p>
                <div className='flex flex-col gap-3'>
                    {THICKNESS_CLASSES.map((thickness) => (
                        <Progress key={thickness} value={60} className={thickness} aria-label={`두께 ${thickness}`} />
                    ))}
                </div>
            </section>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>max · 단계 진행</p>
                <div className='flex flex-col gap-1.5'>
                    <div className='flex items-center justify-between gap-2 text-2xs leading-none'>
                        <span className='text-foreground'>배포 단계</span>
                        <span className='text-foreground tabular-nums'>
                            {STAGE_CURRENT} / {STAGE_TOTAL}
                        </span>
                    </div>
                    <Progress value={STAGE_CURRENT} max={STAGE_TOTAL} aria-label='배포 단계 진행률' />
                </div>
            </section>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>제어 · 업로드 진행</p>
                <div className='flex flex-col gap-1.5'>
                    <div className='flex items-center justify-between gap-2 text-2xs leading-none'>
                        <span className='min-w-0 truncate leading-normal text-foreground'>release-assets.zip</span>
                        <span className={uploaded === 0 ? 'text-muted-foreground tabular-nums' : 'text-foreground tabular-nums'}>{uploaded}%</span>
                    </div>
                    <Progress value={uploaded} aria-label='release-assets.zip 업로드 진행률' />
                </div>
                <div className='flex flex-wrap items-center gap-2'>
                    <Button size='sm' onClick={handleAdvance} disabled={uploaded >= UPLOAD_TOTAL}>
                        {UPLOAD_STEP}% 진행
                    </Button>
                    <Button variant='outline' size='sm' onClick={handleReset} disabled={uploaded === 0}>
                        초기화
                    </Button>
                </div>
            </section>
        </div>
    )
}
