'use client'

import { useState, type FC } from 'react'
import { MoveHorizontal } from 'lucide-react'
import type { BlogSeriesCard } from '@entities/blog/blog.type'
import { Badge } from '@shared/ui/badge'
import { Switch } from '@shared/ui/switch'
import { VirtualScroll } from '@shared/ui/virtual-scroll'

type HorizontalSeriesStripProps = {
    series: readonly BlogSeriesCard[]
}

export const HorizontalSeriesStrip: FC<HorizontalSeriesStripProps> = ({ series }) => {
    const [isAlwaysVisible, setIsAlwaysVisible] = useState(true)

    return (
        <section aria-label='가로 물리 가상 스크롤 시리즈 레일' className='border-b border-border bg-card'>
            <div className='flex h-9 items-center justify-between gap-2 border-b border-border bg-muted/20 px-4'>
                <div className='inline-flex min-w-0 items-center gap-2 text-2xs leading-none font-medium text-foreground [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0'>
                    <MoveHorizontal className='text-signal' />
                    <span className='sp-micro-label text-foreground max-sm:truncate max-sm:leading-normal'>
                        HORIZONTAL VIRTUAL SCROLL · 마우스 드래그 스와이프 · 휠 가로 전환
                    </span>
                </div>
                <label className='inline-flex shrink-0 cursor-pointer items-center gap-2 text-2xs leading-none text-muted-foreground'>
                    <span className='font-mono'>alwaysVisible</span>
                    <Switch checked={isAlwaysVisible} onCheckedChange={setIsAlwaysVisible} aria-label='가로 스크롤바 상시 표시 전환' />
                </label>
            </div>

            <VirtualScroll orientation='horizontal' alwaysVisible={isAlwaysVisible} enableWheelHorizontal enableDragSwipe className='bg-background'>
                <div className='flex w-max min-w-full items-stretch gap-px bg-border'>
                    {series.map((item) => (
                        <article
                            key={item.id}
                            className='flex w-64 shrink-0 grow flex-col justify-between bg-card p-3.5 transition-colors hover:bg-muted/35 select-none'>
                            <div className='flex items-center justify-between gap-2'>
                                <span className='font-mono text-2xs text-signal tabular-nums'>{item.index}</span>
                                <Badge variant='outline'>{item.topic}</Badge>
                            </div>
                            <h3 className='mt-2.5 text-xs leading-snug font-semibold text-foreground'>{item.title}</h3>
                            <div className='mt-3 flex items-center justify-between border-t border-border pt-2 font-mono text-3xs text-muted-foreground tabular-nums'>
                                <span>{item.postCount} POSTS</span>
                                <time dateTime={item.updatedAt}>{item.updatedAt}</time>
                            </div>
                        </article>
                    ))}
                </div>
            </VirtualScroll>
        </section>
    )
}
