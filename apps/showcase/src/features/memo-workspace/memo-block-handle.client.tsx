'use client'

import { ArrowDown, ArrowUp, Copy, GripVertical, Trash2 } from 'lucide-react'
import { useRef, useState, type FC, type PointerEvent } from 'react'
import { cn } from '@shared/lib/cn'
import { Button } from '@shared/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@shared/ui/dropdown-menu'

const DRAG_START_PX = 4

export type MemoBlockHandleAction = 'up' | 'down' | 'duplicate' | 'remove'

type MemoBlockHandleProps = {
    label: string
    isActive: boolean
    isFirst: boolean
    isLast: boolean
    onAction: (action: MemoBlockHandleAction) => void
    onDragMove: (clientY: number) => void
    onDragEnd: (isDropped: boolean) => void
}

export const MemoBlockHandle: FC<MemoBlockHandleProps> = ({ label, isActive, isFirst, isLast, onAction, onDragMove, onDragEnd }) => {
    const startYRef = useRef<number | null>(null)
    const hasDraggedRef = useRef(false)

    const [isOpen, setIsOpen] = useState(false)

    const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
        if (event.button !== 0) return

        event.preventDefault()
        startYRef.current = event.clientY
        hasDraggedRef.current = false
        event.currentTarget.setPointerCapture(event.pointerId)
    }

    const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
        if (startYRef.current === null) return

        if (!hasDraggedRef.current && Math.abs(event.clientY - startYRef.current) < DRAG_START_PX) return

        hasDraggedRef.current = true
        onDragMove(event.clientY)
    }

    const handlePointerEnd = (isDropped: boolean) => {
        startYRef.current = null

        if (hasDraggedRef.current) onDragEnd(isDropped)
    }

    const handleClick = () => {
        if (!hasDraggedRef.current) setIsOpen(true)

        hasDraggedRef.current = false
    }

    return (
        <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
            <DropdownMenuTrigger asChild>
                <Button
                    type='button'
                    variant='ghost'
                    size='icon-xs'
                    aria-label={`${label} 줄 옮기기와 메뉴`}
                    data-slot='memo-block-handle'
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={() => handlePointerEnd(true)}
                    onPointerCancel={() => handlePointerEnd(false)}
                    onClick={handleClick}
                    className={cn(
                        'cursor-grab touch-none text-muted-foreground opacity-0 group-hover/block:opacity-100 focus-visible:opacity-100 active:translate-y-0 active:cursor-grabbing data-[state=open]:opacity-100',
                        isActive ? 'opacity-100' : 'pointer-coarse:hidden',
                    )}>
                    <GripVertical />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='start'>
                <DropdownMenuItem disabled={isFirst} onSelect={() => onAction('up')}>
                    <ArrowUp />
                    위로 옮기기
                </DropdownMenuItem>
                <DropdownMenuItem disabled={isLast} onSelect={() => onAction('down')}>
                    <ArrowDown />
                    아래로 옮기기
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => onAction('duplicate')}>
                    <Copy />
                    복제
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => onAction('remove')} className='text-destructive focus:text-destructive'>
                    <Trash2 />
                    지우기
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
