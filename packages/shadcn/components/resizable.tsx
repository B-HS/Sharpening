'use client'

import { useRef, useState, type CSSProperties, type FC, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { cn } from '../lib/cn'
import type { SharpeningLabels } from '../lib/labels'
import { useLabels } from '../lib/locale'

const DEFAULT_LABELS: SharpeningLabels['resizable'] = { handle: '패널 크기 조절' }
const MIN_SPLIT_PERCENT = 20
const MAX_SPLIT_PERCENT = 80
const KEYBOARD_STEP_PERCENT = 5

export type ResizableSplitProps = {
    left: ReactNode
    right: ReactNode
    defaultRatio?: number
    labels?: Partial<SharpeningLabels['resizable']>
    className?: string
}

export const ResizableSplit: FC<ResizableSplitProps> = ({ left, right, defaultRatio = 50, labels, className }) => {
    const containerRef = useRef<HTMLDivElement>(null)
    const isDraggingRef = useRef(false)
    const [ratio, setRatio] = useState(defaultRatio)
    const text = useLabels('resizable', DEFAULT_LABELS, labels)

    const updateRatioFromClientX = (clientX: number) => {
        if (!containerRef.current) {
            return
        }

        const rect = containerRef.current.getBoundingClientRect()

        if (rect.width <= 0) {
            return
        }

        const next = ((clientX - rect.left) / rect.width) * 100
        setRatio(Math.max(MIN_SPLIT_PERCENT, Math.min(MAX_SPLIT_PERCENT, next)))
    }

    const handleSeparatorPointerDown = (event: PointerEvent<HTMLDivElement>) => {
        isDraggingRef.current = true
        event.currentTarget.setPointerCapture(event.pointerId)
    }

    const handleSeparatorPointerMove = (event: PointerEvent<HTMLDivElement>) => {
        if (!isDraggingRef.current) {
            return
        }

        updateRatioFromClientX(event.clientX)
    }

    const handleSeparatorPointerEnd = (event: PointerEvent<HTMLDivElement>) => {
        if (!isDraggingRef.current) {
            return
        }

        isDraggingRef.current = false

        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId)
        }
    }

    const handleSeparatorKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'ArrowLeft') {
            event.preventDefault()
            setRatio((prev) => Math.max(MIN_SPLIT_PERCENT, prev - KEYBOARD_STEP_PERCENT))
            return
        }

        if (event.key === 'ArrowRight') {
            event.preventDefault()
            setRatio((prev) => Math.min(MAX_SPLIT_PERCENT, prev + KEYBOARD_STEP_PERCENT))
            return
        }

        if (event.key === 'Home') {
            event.preventDefault()
            setRatio(MIN_SPLIT_PERCENT)
            return
        }

        if (event.key === 'End') {
            event.preventDefault()
            setRatio(MAX_SPLIT_PERCENT)
        }
    }

    const splitStyle = { '--sp-split-ratio': `${ratio}%` } as CSSProperties

    return (
        <div ref={containerRef} data-slot='resizable' style={splitStyle} className={cn('flex min-h-0 w-full flex-col lg:flex-row', className)}>
            <div className='min-w-0 shrink-0 overflow-hidden lg:basis-(--sp-split-ratio)'>{left}</div>
            <div
                role='separator'
                aria-orientation='vertical'
                aria-label={text.handle}
                aria-valuenow={Math.round(ratio)}
                aria-valuemin={MIN_SPLIT_PERCENT}
                aria-valuemax={MAX_SPLIT_PERCENT}
                tabIndex={0}
                onPointerDown={handleSeparatorPointerDown}
                onPointerMove={handleSeparatorPointerMove}
                onPointerUp={handleSeparatorPointerEnd}
                onPointerCancel={handleSeparatorPointerEnd}
                onKeyDown={handleSeparatorKeyDown}
                className='relative hidden w-px shrink-0 cursor-col-resize touch-none bg-border transition-colors outline-none after:absolute after:inset-y-0 after:-inset-x-1.5 after:content-[""] hover:bg-ring focus-visible:bg-signal lg:block'
            />
            <div className='min-w-0 flex-1 overflow-hidden'>{right}</div>
        </div>
    )
}
