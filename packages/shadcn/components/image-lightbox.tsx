'use client'

import { useEffect, useState, type FC } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { MediaFailure, useMediaFailureText } from '../internal/media-failure.client'
import { cn } from '../lib/cn'
import { formatLabel, type SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'
import { Button } from './button'
import { Dialog, DialogContent, DialogTitle } from './dialog'
import { MediaImage } from './media-image'
import { Skeleton } from './skeleton'
import { Spinner } from './spinner'

const DEFAULT_LABELS: SharpeningLabels['imageLightbox'] = {
    title: '이미지 상세 보기',
    close: '라이트박스 닫기',
    previousImage: '이전 이미지',
    nextImage: '다음 이미지',
    loading: '이미지 불러오는 중',
    failureMessage: '',
}
const IMAGE_FRAME_CLASS = 'flex max-h-full max-w-full items-center justify-center border border-border bg-background'
const IMAGE_CLASS = 'max-h-[70dvh] max-w-full object-contain'
const PENDING_IMAGE_CLASS = 'absolute inset-0 opacity-0'

export type LightboxImageItem = {
    id: string
    url: string
    alt?: string
    caption?: string
    previewUrl?: string
    status?: 'loading' | 'error'
}

export type ImageLightboxProps = {
    images: readonly LightboxImageItem[]
    initialIndex?: number
    isOpen: boolean
    onOpenChange: (isOpen: boolean) => void
    labels?: Partial<SharpeningLabels['imageLightbox']>
    className?: string
}

type LightboxViewProps = {
    image: LightboxImageItem | undefined
    hasLoadingStates: boolean
    hasStatusRegion: boolean
    imageIndex: number
    imageCount: number
    text: SharpeningLabels['imageLightbox']
    onClose: () => void
    onPrevious: () => void
    onNext: () => void
}

const LightboxView: FC<LightboxViewProps> = ({
    image,
    hasLoadingStates,
    hasStatusRegion,
    imageIndex,
    imageCount,
    text,
    onClose,
    onPrevious,
    onNext,
}) => {
    const originalKey = `${image?.id} ${image?.status} ${image?.url}`
    const [prevOriginalKey, setPrevOriginalKey] = useState(originalKey)
    const [originalState, setOriginalState] = useState<'pending' | 'ready' | 'failed'>('pending')
    const [settledPreview, setSettledPreview] = useState<{ url: string; state: 'ready' | 'failed' } | null>(null)

    if (originalKey !== prevOriginalKey) {
        setPrevOriginalKey(originalKey)
        setOriginalState('pending')
    }

    const alt = image?.alt ?? image?.caption ?? image?.id ?? ''
    const mediaLabels: Partial<SharpeningLabels['mediaImage']> = text.failureMessage ? { failureMessage: text.failureMessage } : {}
    const failureOptions = { alt: image?.alt || image?.caption || image?.id || '', canShowAlt: false, labels: mediaLabels }
    const { name: failureName } = useMediaFailureText(failureOptions)
    const hasFailed = image?.status === 'error' || originalState === 'failed'
    const isLoading = hasLoadingStates && !hasFailed && originalState === 'pending'

    const renderImage = () => {
        if (!image) {
            return null
        }

        const { url, previewUrl, status } = image

        if (hasFailed) {
            return <MediaFailure {...failureOptions} className={IMAGE_FRAME_CLASS} />
        }

        if (!hasLoadingStates) {
            return <MediaImage src={url} alt={alt} containerClassName={IMAGE_FRAME_CLASS} labels={mediaLabels} className={IMAGE_CLASS} />
        }

        const previewState = previewUrl && settledPreview?.url === previewUrl ? settledPreview.state : 'pending'
        const hasSkeleton = isLoading && previewState !== 'ready'

        return (
            <div
                data-slot='media-image'
                className={cn('relative overflow-hidden', IMAGE_FRAME_CLASS, hasSkeleton && 'aspect-video w-full max-w-3xl')}>
                {hasSkeleton && <Skeleton aria-hidden='true' className='absolute inset-0 size-full' />}
                {isLoading && previewUrl && previewState !== 'failed' && (
                    <img
                        key={previewUrl}
                        src={previewUrl}
                        alt={alt}
                        decoding='sync'
                        onLoad={() => setSettledPreview({ url: previewUrl, state: 'ready' })}
                        onError={() => setSettledPreview({ url: previewUrl, state: 'failed' })}
                        className={cn('block', IMAGE_CLASS, hasSkeleton && PENDING_IMAGE_CLASS)}
                    />
                )}
                {!status && (
                    <img
                        key={originalKey}
                        src={url}
                        alt={isLoading ? '' : alt}
                        decoding='sync'
                        onLoad={() => setOriginalState('ready')}
                        onError={() => setOriginalState('failed')}
                        className={cn('block', IMAGE_CLASS, isLoading && PENDING_IMAGE_CLASS)}
                    />
                )}
            </div>
        )
    }

    return (
        <>
            <div className='flex h-sub-bar shrink-0 items-stretch justify-between border-b border-border bg-card ps-4 pe-0'>
                <div className='flex min-w-0 items-center gap-2'>
                    <span className='shrink-0 font-mono text-2xs whitespace-nowrap text-muted-foreground tabular-nums'>
                        {imageCount > 0 ? `${imageIndex + 1} / ${imageCount}` : '0 / 0'}
                    </span>
                    {image?.caption && <span className='truncate text-xs text-foreground'>{image.caption}</span>}
                </div>
                {isLoading && (
                    <span className='ms-auto flex w-10 shrink-0 items-center justify-center border-s border-border'>
                        <Spinner label={text.loading} />
                    </span>
                )}
                <Button type='button' variant='ghost' size='bar-icon' aria-label={text.close} onClick={onClose} className='border-s border-border'>
                    <X className='size-4' />
                </Button>
            </div>

            {hasStatusRegion && (
                <p role='status' className='sr-only'>
                    {hasFailed ? failureName : ''}
                </p>
            )}

            <div
                className={cn(
                    'relative flex min-h-0 flex-1 items-center justify-center bg-sidebar py-4 sm:py-8',
                    imageCount > 1 ? 'px-14' : 'px-4 sm:px-8',
                )}>
                {renderImage()}

                {imageCount > 1 && (
                    <>
                        <Button
                            type='button'
                            variant='outline'
                            size='icon'
                            aria-label={text.previousImage}
                            onClick={onPrevious}
                            className='absolute inset-y-0 left-3 my-auto bg-popover'>
                            <ChevronLeft className='size-4' />
                        </Button>
                        <Button
                            type='button'
                            variant='outline'
                            size='icon'
                            aria-label={text.nextImage}
                            onClick={onNext}
                            className='absolute inset-y-0 right-3 my-auto bg-popover'>
                            <ChevronRight className='size-4' />
                        </Button>
                    </>
                )}
            </div>
        </>
    )
}

export const ImageLightbox: FC<ImageLightboxProps> = ({ images, initialIndex = 0, isOpen, onOpenChange, labels, className }) => {
    const [currentIndex, setCurrentIndex] = useState(initialIndex)
    const [prevOpen, setPrevOpen] = useState(isOpen)
    const [prevInitialIndex, setPrevInitialIndex] = useState(initialIndex)
    const [loadingStateImageIds, setLoadingStateImageIds] = useState<readonly string[]>([])
    const text = useLabels('imageLightbox', DEFAULT_LABELS, labels)

    if (isOpen !== prevOpen || initialIndex !== prevInitialIndex) {
        setPrevOpen(isOpen)
        setPrevInitialIndex(initialIndex)
        if (isOpen) {
            setCurrentIndex(Math.max(0, Math.min(Math.max(0, images.length - 1), initialIndex)))
        }
    }

    const newLoadingStateImageIds = images
        .filter(({ id, status, previewUrl }) => (status || previewUrl) && !loadingStateImageIds.includes(id))
        .map(({ id }) => id)

    if (newLoadingStateImageIds.length > 0) {
        setLoadingStateImageIds([...loadingStateImageIds, ...newLoadingStateImageIds])
    }

    const total = images.length
    const safeIndex = total > 0 ? Math.max(0, Math.min(total - 1, currentIndex)) : 0
    const activeImage = images[safeIndex]
    const imageName = activeImage?.caption || activeImage?.alt || activeImage?.id || ''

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
                <DialogTitle className='sr-only'>{formatLabel(text.title, { name: imageName })}</DialogTitle>
                <LightboxView
                    image={activeImage}
                    hasLoadingStates={activeImage !== undefined && loadingStateImageIds.includes(activeImage.id)}
                    hasStatusRegion={loadingStateImageIds.length > 0}
                    imageIndex={safeIndex}
                    imageCount={total}
                    text={text}
                    onClose={() => onOpenChange(false)}
                    onPrevious={handlePrev}
                    onNext={handleNext}
                />
            </DialogContent>
        </Dialog>
    )
}
