'use client'

import { useEffect, useRef, useState, type ComponentProps, type FC } from 'react'
import { MediaFailure } from '../internal/media-failure.client'
import { cn } from '../lib/cn'
import type { SharpeningLabels } from '../lib/labels'
import { Skeleton } from './skeleton'

export type MediaImageProps = Omit<ComponentProps<'img'>, 'src'> & {
    src: string
    subSrc?: string
    alt: string
    containerClassName?: string
    fallbackLabel?: string
    labels?: Partial<SharpeningLabels['mediaImage']>
}

export const MediaImage: FC<MediaImageProps> = ({
    src,
    subSrc,
    alt,
    className,
    containerClassName,
    fallbackLabel,
    labels,
    onLoad,
    onError,
    ...props
}) => {
    const imageRef = useRef<HTMLImageElement>(null)
    const settledSrcRef = useRef<string | null>(null)
    const [activeSrc, setActiveSrc] = useState(src)
    const [prevPropSrc, setPrevPropSrc] = useState(src)
    const [isLoaded, setIsLoaded] = useState(false)
    const [hasFailed, setHasFailed] = useState(false)

    if (src !== prevPropSrc) {
        setPrevPropSrc(src)
        setActiveSrc(src)
        setIsLoaded(false)
        setHasFailed(false)
    }

    const handleError = (event: React.SyntheticEvent<HTMLImageElement>) => {
        settledSrcRef.current = activeSrc

        if (subSrc && activeSrc !== subSrc) {
            setActiveSrc(subSrc)
            setIsLoaded(false)
            return
        }

        setHasFailed(true)
        setIsLoaded(true)
        onError?.(event)
    }

    const handleLoad = (event: React.SyntheticEvent<HTMLImageElement>) => {
        settledSrcRef.current = activeSrc
        setIsLoaded(true)
        onLoad?.(event)
    }

    useEffect(() => {
        const image = imageRef.current

        if (!image?.complete || settledSrcRef.current === activeSrc) {
            return
        }

        if (image.naturalWidth > 0) {
            setIsLoaded(true)
            return
        }

        image.src = activeSrc
    }, [activeSrc])

    if (hasFailed) {
        return <MediaFailure alt={alt} labels={labels} fallbackLabel={fallbackLabel} className={containerClassName} />
    }

    return (
        <div data-slot='media-image' className={cn('relative overflow-hidden bg-muted/30', containerClassName)}>
            {!isLoaded && <Skeleton className='absolute inset-0 size-full' />}
            <img
                ref={imageRef}
                src={activeSrc}
                alt={alt}
                onLoad={handleLoad}
                onError={handleError}
                className={cn('block transition-opacity duration-150 ease-standard', isLoaded ? 'opacity-100' : 'opacity-0', className)}
                {...props}
            />
        </div>
    )
}
