'use client'

import type { FC } from 'react'
import { ImageOff } from 'lucide-react'
import { cn } from '../lib/cn'
import type { LabelOverride, SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'

const DEFAULT_LABELS: SharpeningLabels['mediaImage'] = { fallbackLabel: '이미지를 불러올 수 없습니다', failureMessage: '' }

type MediaFailureTextOptions = {
    alt: string
    canShowAlt?: boolean
    labels?: LabelOverride<SharpeningLabels['mediaImage']> | undefined
    fallbackLabel?: string | undefined
}

type MediaFailureProps = MediaFailureTextOptions & {
    className?: string | undefined
}

/**
 * Picks the text of an image that could not be loaded: the failure message, else the `alt` when `canShowAlt` allows it, else the fallback label. `name` also keeps the `alt`.
 */
export const useMediaFailureText = ({ alt, canShowAlt = true, labels, fallbackLabel }: MediaFailureTextOptions) => {
    const text = useLabels('mediaImage', DEFAULT_LABELS, labels, { fallbackLabel })
    const message = text.failureMessage || (canShowAlt && alt) || text.fallbackLabel

    return { message, name: alt && alt !== message ? `${alt}, ${message}` : message }
}

/**
 * Takes the place of an image that could not be loaded.
 */
export const MediaFailure: FC<MediaFailureProps> = ({ className, ...options }) => {
    const { message, name } = useMediaFailureText(options)

    return (
        <div
            data-slot='media-image'
            role='img'
            aria-label={name}
            className={cn(
                'flex min-h-24 w-full flex-col items-center justify-center gap-1.5 bg-muted/40 p-3 text-center text-2xs text-muted-foreground',
                className,
            )}>
            <ImageOff className='size-4 shrink-0' aria-hidden='true' />
            <span className='leading-4'>{message}</span>
        </div>
    )
}
