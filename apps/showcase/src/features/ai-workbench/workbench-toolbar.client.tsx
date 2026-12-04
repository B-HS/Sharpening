'use client'

import { useEffect, useState, type FC } from 'react'
import { ArrowLeftRight, Command as CommandIcon } from 'lucide-react'
import { toast } from 'sonner'
import type { LayoutDirection } from '@entities/workbench/workbench.type'
import { Button } from '@shared/ui/button'
import { ButtonGroup } from '@shared/ui/button-group'
import { Command } from '@shared/ui/command'
import { Kbd } from '@shared/ui/kbd'
import { Popover, PopoverContent, PopoverTrigger } from '@shared/ui/popover'
import { Tooltip, TooltipContent, TooltipTrigger } from '@shared/ui/tooltip'

type WorkbenchToolbarProps = {
    direction: LayoutDirection
    onDirectionChange: (next: LayoutDirection) => void
    onClearAttachments: () => void
}

export const WorkbenchToolbar: FC<WorkbenchToolbarProps> = ({ direction, onDirectionChange, onClearAttachments }) => {
    const [isPaletteOpen, setIsPaletteOpen] = useState(false)

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault()
                setIsPaletteOpen((prev) => !prev)
            }
        }

        window.addEventListener('keydown', handleKeyDown)
        return () => window.removeEventListener('keydown', handleKeyDown)
    }, [])

    const commandItems = [
        {
            id: 'cmd-export',
            group: 'Trace',
            label: '스팬 워터폴 JSON 내보내기',
            shortcut: 'E',
            onSelect: () => {
                setIsPaletteOpen(false)
                toast.success('Trace 스팬 워터폴을 내보냈습니다.')
            },
        },
        {
            id: 'cmd-dir',
            group: 'Layout',
            label: '양방향 레이아웃 전환 (LTR / RTL)',
            shortcut: 'D',
            onSelect: () => {
                setIsPaletteOpen(false)
                onDirectionChange(direction === 'ltr' ? 'rtl' : 'ltr')
            },
        },
        {
            id: 'cmd-clear-att',
            group: 'Context',
            label: '첨부 컨텍스트 모두 비우기',
            shortcut: 'X',
            onSelect: () => {
                setIsPaletteOpen(false)
                onClearAttachments()
                toast.info('첨부된 컨텍스트 파일을 비웠습니다.')
            },
        },
    ]

    const nextDirection: LayoutDirection = direction === 'ltr' ? 'rtl' : 'ltr'

    const handlePaletteEscapeKeyDown = (event: KeyboardEvent) => {
        if (event.target instanceof HTMLInputElement && event.target.value !== '') {
            event.preventDefault()
        }
    }

    return (
        <ButtonGroup variant='flush' className='shrink-0 gap-0'>
            <Tooltip>
                <TooltipTrigger asChild>
                    <Button
                        size='bar'
                        variant='outline'
                        aria-label={`텍스트 방향 전환 (현재 ${direction.toUpperCase()})`}
                        onClick={() => onDirectionChange(nextDirection)}>
                        <ArrowLeftRight className='size-3.5 text-muted-foreground' />
                        <span className='font-mono text-2xs uppercase'>{direction}</span>
                    </Button>
                </TooltipTrigger>
                <TooltipContent>클릭 시 {nextDirection.toUpperCase()} 레이아웃으로 전환</TooltipContent>
            </Tooltip>

            <Popover open={isPaletteOpen} onOpenChange={setIsPaletteOpen}>
                <PopoverTrigger asChild>
                    <Button size='bar' variant='outline' className='w-20 justify-center px-2'>
                        <CommandIcon className='size-3.5' />
                        <Kbd>Ctrl+K</Kbd>
                    </Button>
                </PopoverTrigger>
                <PopoverContent align='end' className='w-80 p-0' onEscapeKeyDown={handlePaletteEscapeKeyDown}>
                    <Command items={commandItems} onEscape={() => setIsPaletteOpen(false)} className='border-0' />
                </PopoverContent>
            </Popover>
        </ButtonGroup>
    )
}
