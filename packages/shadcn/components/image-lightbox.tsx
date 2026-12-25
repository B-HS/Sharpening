'use client'

import { useEffect, useState, type FC } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { cn } from '../lib/cn'
import type { SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'
import { Button } from './button'
import { Dialog, DialogContent, DialogTitle } from './dialog'
import { MediaImage } from './media-image'

const DEFAULT_LABELS: SharpeningLabels['imageLightbox'] = {
    title: '이미지 상세 보기',
    close: '라이트박스 닫기',
    previousImage: '이전 이미지',
    nextImage: '다음 이미지',
}

export type LightboxImageItem = {
    id: string
    url: string
    alt?: string
    caption?: string
}

export type ImageLightboxProps = {
    images: readonly LightboxImageItem[]
    initialIndex?: number
    isOpen: boolean
    onOpenChange: (isOpen: boolean) => void
    labels?: Partial<SharpeningLabels['imageLightbox']>
    className?: string
}

export const ImageLightbox: FC<ImageLightboxProps> = ({ images, initialIndex = 0, isOpen, onOpenChange, labels, className }) => {
    const [currentIndex, setCurrentIndex] = useState(initialIndex)
    const [prevOpen, setPrevOpen] = useState(isOpen)
    const [prevInitialIndex, setPrevInitialIndex] = useState(initialIndex)
    const text = useLabels('imageLightbox', DEFAULT_LABELS, labels)

    if (isOpen !== prevOpen || initialIndex !== prevInitialIndex) {
        setPrevOpen(isOpen)
        setPrevInitialIndex(initialIndex)
        if (isOpen) {
            setCurrentIndex(Math.max(0, Math.min(Math.max(0, images.length - 1), initialIndex)))
        }
    }

    const total = images.length
    const safeIndex = total > 0 ? Math.max(0, Math.min(total - 1, currentIndex)) : 0
    const activeImage = images[safeIndex]

    const handlePrev = () => {
        if (total <= 1) {
            return
        }
        setCurrentIndex((prev) => (prev - 1 + total) % total)
    }

    const handleNext = () => {
        if (total <= 1) {
            return
        }
        setCurrentIndex((prev) => (prev + 1) % total)
    }

    useEffect(() => {
        if (!isOpen || total <= 1) {
            return
        }

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'ArrowLeft') {
                event.preventDefault()
                setCurrentIndex((prev) => (prev - 1 + total) % total)
                return
            }

            if (event.key === 'ArrowRight') {
                event.preventDefault()
                setCurrentIndex((prev) => (prev + 1) % total)
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [isOpen, total])

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent
                hasCloseButton={false}
                className={cn('flex h-[90dvh] max-h-[90dvh] w-[calc(100%-2rem)] max-w-5xl flex-col bg-sidebar p-0', className)}>
                <DialogTitle className='sr-only'>{text.title}</DialogTitle>

                <div className='flex h-sub-bar shrink-0 items-stretch justify-between border-b border-border bg-card ps-4 pe-0'>
                    <div className='flex min-w-0 items-center gap-2'>
                        <span className='shrink-0 font-mono text-2xs whitespace-nowrap text-muted-foreground tabular-nums'>
                            {total > 0 ? `${safeIndex + 1} / ${total}` : '0 / 0'}
                        </span>
                        {activeImage?.caption && <span className='truncate text-xs text-foreground'>{activeImage.caption}</span>}
                    </div>
                    <Button
                        type='button'
                        variant='ghost'
                        size='bar-icon'
                        aria-label={text.close}
                        onClick={() => onOpenChange(false)}
                        className='border-s border-border'>
                        <X className='size-4' />
                    </Button>
                </div>

                <div
                    className={cn(
                        'relative flex min-h-0 flex-1 items-center justify-center bg-sidebar py-4 sm:py-8',
                        total > 1 ? 'px-14' : 'px-4 sm:px-8',
                    )}>
                    {activeImage && (
                        <MediaImage
                            src={activeImage.url}
                            alt={activeImage.alt ?? activeImage.caption ?? activeImage.id}
                            containerClassName='flex max-h-full max-w-full items-center justify-center border border-border bg-background'
                            className='max-h-[70dvh] max-w-full object-contain'
                        />
                    )}

                    {total > 1 && (
                        <>
                            <Button
                                type='button'
                                variant='outline'
                                size='icon'
                                aria-label={text.previousImage}
                                onClick={handlePrev}
                                className='absolute inset-y-0 left-3 my-auto bg-popover'>
                                <ChevronLeft className='size-4' />
                            </Button>
                            <Button
                                type='button'
                                variant='outline'
                                size='icon'
                                aria-label={text.nextImage}
                                onClick={handleNext}
                                className='absolute inset-y-0 right-3 my-auto bg-popover'>
                                <ChevronRight className='size-4' />
                            </Button>
                        </>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
