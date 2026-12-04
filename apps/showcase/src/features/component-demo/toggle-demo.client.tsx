'use client'

import { useState, type FC } from 'react'
import { Bell, Pin, Star } from 'lucide-react'
import { Spinner } from '@shared/ui/spinner'
import { Toggle } from '@shared/ui/toggle'

const VARIANTS = ['default', 'outline'] as const

const SIZES = ['sm', 'default', 'lg'] as const

export const ToggleDemo: FC = () => {
    const [isLive, setIsLive] = useState(true)
    const [isNotified, setIsNotified] = useState(false)

    return (
        <div className='flex max-w-3xl flex-col gap-5'>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>변형 · 꺼짐과 켜짐</p>
                <div className='flex flex-wrap items-center gap-2'>
                    {VARIANTS.map((variant) => (
                        <div key={variant} className='flex items-center gap-2'>
                            <Toggle variant={variant}>{variant}</Toggle>
                            <Toggle variant={variant} defaultPressed>
                                {variant}
                            </Toggle>
                        </div>
                    ))}
                </div>
            </section>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>크기</p>
                <div className='flex flex-wrap items-center gap-2'>
                    {SIZES.map((size) => (
                        <Toggle key={size} size={size} defaultPressed>
                            {size}
                        </Toggle>
                    ))}
                </div>
            </section>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>아이콘과 텍스트 · 아이콘 전용 · 비활성</p>
                <div className='flex flex-wrap items-center gap-2'>
                    <Toggle pressed={isNotified} onPressedChange={setIsNotified}>
                        <Bell />
                        배포 알림
                    </Toggle>
                    <Toggle defaultPressed aria-label='즐겨찾기'>
                        <Star />
                    </Toggle>
                    <Toggle aria-label='상단에 고정'>
                        <Pin />
                    </Toggle>
                    <Toggle disabled>고정됨</Toggle>
                    <Toggle disabled defaultPressed>
                        잠김
                    </Toggle>
                </div>
            </section>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>바 크기</p>
                <div className='flex h-10 items-stretch border border-border bg-card'>
                    <span className='flex min-w-0 flex-1 items-center truncate px-3 text-xs font-semibold text-foreground'>배포 로그</span>
                    <Toggle size='bar' pressed={isLive} onPressedChange={setIsLive} aria-label='실시간 스트림' className='border-l border-border'>
                        {isLive && <Spinner className='size-3 text-current' label='로그 수신 중' />}
                        LIVE
                    </Toggle>
                </div>
            </section>
        </div>
    )
}
