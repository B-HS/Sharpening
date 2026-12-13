'use client'

import { useEffect, type FC, type RefObject } from 'react'
import { isHeadingLevel } from '@sharpening/scrollbar-toc/core/heading-levels'
import { createScrollbarToc } from '@sharpening/scrollbar-toc/dom'
import { SCROLL_THUMB_MIN_SIZE_PX, SCROLL_TRACK_MARGIN_PX } from '../internal/virtual-scroll-physics'

const LEVEL_SEPARATOR = ','

export type ScrollbarTocProps = {
    containerSelector?: string
    containerRef?: RefObject<HTMLElement | null>
    scrollOffset?: number
    rightOffset?: number
    buttonHeight?: number
    exceptLevel?: number[]
    contentKey?: string | number
}

export const ScrollbarToc: FC<ScrollbarTocProps> = ({
    containerSelector = 'article',
    containerRef,
    scrollOffset,
    rightOffset = 8,
    buttonHeight = 22,
    exceptLevel,
    contentKey,
}) => {
    const exceptLevelKey = exceptLevel?.join(LEVEL_SEPARATOR) ?? ''

    useEffect(() => {
        const controller = createScrollbarToc(() => containerRef?.current ?? document.querySelector<HTMLElement>(containerSelector), {
            exceptLevels: exceptLevelKey.split(LEVEL_SEPARATOR).map(Number).filter(isHeadingLevel),
            scrollOffset,
            inlineEndOffset: rightOffset,
            buttonHeight,
            trackInset: SCROLL_TRACK_MARGIN_PX,
            minThumbLength: SCROLL_THUMB_MIN_SIZE_PX,
        })

        return controller.destroy
    }, [containerSelector, containerRef, scrollOffset, rightOffset, buttonHeight, exceptLevelKey, contentKey])

    return null
}
