'use client'

import { FolderInput, Pin, PinOff, Trash2 } from 'lucide-react'
import { useRef, useState, type FC, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { clampSwipeOffset, isHorizontalSwipe, MEMO_SWIPE_ACTIONS_WIDTH_PX, shouldOpenSwipe } from '@entities/memo/memo-swipe'
import { cn } from '@shared/lib/cn'
import { Button } from '@shared/ui/button'

const ACTION_CLASS = 'w-14 flex-col gap-1 px-0'

type MemoSwipeRowProps = {
    isOpen: boolean
    isPinned: boolean
    onOpenChange: (isOpen: boolean) => void
    onPinToggle: () => void
    onMove: () => void
    onRemove: () => void
    children: ReactNode
}

export const MemoSwipeRow: FC<MemoSwipeRowProps> = ({ isOpen, isPinned, onOpenChange, onPinToggle, onMove, onRemove, children }) => {
    const startRef = useRef<{ x: number; y: number; isSwiping: boolean } | null>(null)
    const shouldSkipClickRef = useRef(false)

    const [dragOffset, setDragOffset] = useState<number | null>(null)

    const restOffset = isOpen ? -MEMO_SWIPE_ACTIONS_WIDTH_PX : 0
    const offset = dragOffset ?? restOffset

    const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
        shouldSkipClickRef.current = false

        if (event.pointerType === 'touch') startRef.current = { x: event.clientX, y: event.clientY, isSwiping: false }
    }

    const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
        const start = startRef.current

        if (start === null) return

        const deltaX = event.clientX - start.x

        if (!start.isSwiping && !isHorizontalSwipe(deltaX, event.clientY - start.y)) return

        if (!start.isSwiping) event.currentTarget.setPointerCapture(event.pointerId)

        startRef.current = { ...start, isSwiping: true }
        setDragOffset(clampSwipeOffset(restOffset, deltaX))
    }

    const handlePointerEnd = () => {
        if (startRef.current?.isSwiping && dragOffset !== null) {
            shouldSkipClickRef.current = true
            onOpenChange(shouldOpenSwipe(dragOffset, isOpen))
        }

        startRef.current = null
        setDragOffset(null)
    }

    const handleClickCapture = (event: MouseEvent) => {
        if (!shouldSkipClickRef.current && !isOpen) return

        event.preventDefault()
        event.stopPropagation()

        if (!shouldSkipClickRef.current) onOpenChange(false)

        shouldSkipClickRef.current = false
    }

    const runAction = (action: () => void) => () => {
        onOpenChange(false)
        action()
    }

    return (
        <div data-slot='memo-swipe-row' data-open={isOpen} className='relative flex min-w-0 flex-1 overflow-hidden'>
            <div inert={!isOpen} data-slot='memo-swipe-actions' className='absolute inset-y-0 right-0 flex items-stretch'>
                <Button
                    type='button'
                    variant='ghost'
                    size='bar-sm'
                    onClick={runAction(onPinToggle)}
                    className={cn(ACTION_CLASS, 'border-s border-border')}>
                    {isPinned ? <PinOff /> : <Pin />}
                    {isPinned ? '고정 풀기' : '고정'}
                </Button>
                <Button
                    type='button'
                    variant='ghost'
                    size='bar-sm'
                    onClick={runAction(onMove)}
                    className={cn(ACTION_CLASS, 'border-s border-border')}>
                    <FolderInput />
                    옮기기
                </Button>
                <Button type='button' variant='destructive' size='bar-sm' onClick={runAction(onRemove)} className={ACTION_CLASS}>
                    <Trash2 />
                    지우기
                </Button>
            </div>
            <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerEnd}
                onPointerCancel={handlePointerEnd}
                onClickCapture={handleClickCapture}
                style={offset === 0 ? undefined : { transform: `translateX(${offset}px)` }}
                className={cn(
                    'relative flex min-w-0 flex-1 touch-pan-y bg-card',
                    dragOffset === null && 'transition-transform duration-150 ease-standard motion-reduce:transition-none',
                )}>
                {children}
            </div>
        </div>
    )
}
