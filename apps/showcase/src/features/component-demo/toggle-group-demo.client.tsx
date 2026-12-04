'use client'

import { useState, type FC } from 'react'
import { AlignCenter, AlignLeft, AlignRight } from 'lucide-react'
import { ToggleGroup, ToggleGroupItem } from '@shared/ui/toggle-group'

const RANGES = ['ALL', '1H', '24H', '7D'] as const

const CHANNELS = ['이메일', '슬랙', 'SMS'] as const

const DEFAULT_RANGE = '24H'

export const ToggleGroupDemo: FC = () => {
    const [range, setRange] = useState<string>(DEFAULT_RANGE)
    const [channels, setChannels] = useState<string[]>(['이메일'])

    const handleRangeChange = (value: string) => {
        if (value !== '') setRange(value)
    }

    return (
        <div className='flex max-w-3xl flex-col gap-5'>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>single · 하나만 선택</p>
                <div className='flex flex-wrap items-center gap-3'>
                    <ToggleGroup type='single' value={range} onValueChange={handleRangeChange} aria-label='집계 시간 창'>
                        {RANGES.map((item) => (
                            <ToggleGroupItem key={item} value={item}>
                                {item}
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                    <p className='min-w-0 text-xs text-muted-foreground'>
                        집계 구간 <span className='font-mono text-foreground'>{range}</span>
                    </p>
                </div>
            </section>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>multiple · 여러 개 선택</p>
                <div className='flex flex-wrap items-center gap-3'>
                    <ToggleGroup type='multiple' value={channels} onValueChange={setChannels} aria-label='알림 채널'>
                        {CHANNELS.map((channel) => (
                            <ToggleGroupItem key={channel} value={channel}>
                                {channel}
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                    <p className='min-w-0 text-xs text-muted-foreground tabular-nums'>
                        선택한 채널 <span className={channels.length === 0 ? 'text-muted-foreground' : 'text-foreground'}>{channels.length}</span>개
                    </p>
                </div>
            </section>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>크기 · 아이콘 전용 · 비활성</p>
                <div className='flex flex-wrap items-center gap-3'>
                    <ToggleGroup type='single' size='sm' defaultValue='left' aria-label='문서 정렬 (sm)'>
                        <ToggleGroupItem value='left' aria-label='왼쪽 정렬'>
                            <AlignLeft />
                        </ToggleGroupItem>
                        <ToggleGroupItem value='center' aria-label='가운데 정렬'>
                            <AlignCenter />
                        </ToggleGroupItem>
                        <ToggleGroupItem value='right' aria-label='오른쪽 정렬'>
                            <AlignRight />
                        </ToggleGroupItem>
                    </ToggleGroup>
                    <ToggleGroup type='single' defaultValue='center' aria-label='문서 정렬 (default)'>
                        <ToggleGroupItem value='left' aria-label='왼쪽 정렬'>
                            <AlignLeft />
                        </ToggleGroupItem>
                        <ToggleGroupItem value='center' aria-label='가운데 정렬'>
                            <AlignCenter />
                        </ToggleGroupItem>
                        <ToggleGroupItem value='right' aria-label='오른쪽 정렬'>
                            <AlignRight />
                        </ToggleGroupItem>
                    </ToggleGroup>
                    <ToggleGroup type='single' defaultValue='1H' disabled aria-label='집계 시간 창 (비활성)'>
                        <ToggleGroupItem value='1H'>1H</ToggleGroupItem>
                        <ToggleGroupItem value='24H'>24H</ToggleGroupItem>
                    </ToggleGroup>
                </div>
            </section>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>flush · 바 일체형</p>
                <div className='flex h-10 items-stretch border border-border bg-card'>
                    <span className='flex min-w-0 flex-1 items-center truncate px-3 text-xs font-semibold text-foreground'>배포 목록</span>
                    <ToggleGroup type='single' variant='flush' value={range} onValueChange={handleRangeChange} aria-label='집계 시간 창 (바)'>
                        {RANGES.map((item) => (
                            <ToggleGroupItem key={item} value={item} className='px-3 text-xs'>
                                {item}
                            </ToggleGroupItem>
                        ))}
                    </ToggleGroup>
                </div>
            </section>
        </div>
    )
}
