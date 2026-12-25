'use client'

import { useState, type FC, type KeyboardEvent, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { COARSE_POINTER_ICON_XS_ROW_GAP, COARSE_POINTER_TOUCH_TARGET } from '../internal/touch-target'
import { cn } from '../lib/cn'
import type { SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'

const DEFAULT_LABELS: SharpeningLabels['carousel'] = {
    ariaLabel: '프레임 캐러셀',
    roleDescription: 'carousel',
    slideRoleDescription: 'slide',
    previousSlide: '이전 슬라이드',
    nextSlide: '다음 슬라이드',
}

export type CarouselProps = {
    slides: readonly { id: string; label: string; content: ReactNode }[]
    ariaLabel?: string
    labels?: Partial<SharpeningLabels['carousel']>
    className?: string
}

export const Carousel: FC<CarouselProps> = ({ slides, ariaLabel, labels, className }) => {
    const [index, setIndex] = useState(0)
    const text = useLabels('carousel', DEFAULT_LABELS, labels, { ariaLabel })
    const safeIndex = slides.length > 0 ? Math.min(index, slides.length - 1) : 0
    const current = slides[safeIndex]

    if (!current) {
        return null
    }

    const handlePrevious = () => {
        setIndex((prev) => (prev - 1 + slides.length) % slides.length)
    }

    const handleNext = () => {
        setIndex((prev) => (prev + 1) % slides.length)
    }

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'ArrowLeft') {
            event.preventDefault()
            handlePrevious()
            return
        }

        if (event.key === 'ArrowRight') {
            event.preventDefault()
            handleNext()
        }
    }

    return (
        <div
            role='region'
            aria-roledescription={text.roleDescription}
            aria-label={text.ariaLabel}
            tabIndex={0}
            onKeyDown={handleKeyDown}
            data-slot='carousel'
            className={cn('flex flex-col border border-border bg-card outline-none focus-visible:border-ring', className)}>
            <div role='group' aria-roledescription={text.slideRoleDescription} aria-label={current.label} className='relative overflow-hidden'>
                {current.content}
            </div>
            <div className='flex h-9 items-center justify-between border-t border-border px-3'>
                <span className='font-mono text-2xs text-muted-foreground tabular-nums'>
                    {String(safeIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')} · {current.label}
                </span>
                <div className={`flex items-center gap-1 ${COARSE_POINTER_ICON_XS_ROW_GAP}`}>
                    <button
                        type='button'
                        aria-label={text.previousSlide}
                        onClick={handlePrevious}
                        className={`relative inline-flex size-6 items-center justify-center rounded-[var(--sp-radius-control)] border border-border outline-none hover:bg-muted focus-visible:border-ring ${COARSE_POINTER_TOUCH_TARGET}`}>
                        <ChevronLeft className='size-3.5' />
                    </button>
                    <button
                        type='button'
                        aria-label={text.nextSlide}
                        onClick={handleNext}
                        className={`relative inline-flex size-6 items-center justify-center rounded-[var(--sp-radius-control)] border border-border outline-none hover:bg-muted focus-visible:border-ring ${COARSE_POINTER_TOUCH_TARGET}`}>
                        <ChevronRight className='size-3.5' />
                    </button>
                </div>
            </div>
        </div>
    )
}
