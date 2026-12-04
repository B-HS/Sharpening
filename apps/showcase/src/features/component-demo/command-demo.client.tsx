'use client'

import { useState, type FC } from 'react'
import { CommandIcon } from 'lucide-react'
import { Button } from '@shared/ui/button'
import { Command } from '@shared/ui/command'
import { Kbd } from '@shared/ui/kbd'
import { Popover, PopoverContent, PopoverTrigger } from '@shared/ui/popover'

const COMMAND_SOURCES = [
    { id: 'deploy-new', group: '배포', label: '새 배포 만들기', shortcut: 'N' },
    { id: 'deploy-logs', group: '배포', label: '배포 로그 열기', shortcut: 'L' },
    { id: 'deploy-rollback', group: '배포', label: '직전 배포로 롤백' },
    { id: 'workspace-switch', group: '워크스페이스', label: '워크스페이스 전환', shortcut: 'W' },
    { id: 'workspace-invite', group: '워크스페이스', label: '멤버 초대' },
    { id: 'docs-edit', group: '문서', label: '문서 편집 시작', shortcut: 'E' },
] as const

export const CommandDemo: FC = () => {
    const [isPaletteOpen, setIsPaletteOpen] = useState(false)
    const [lastAction, setLastAction] = useState<string | null>(null)
    const [runCount, setRunCount] = useState(0)

    const createItems = (closesPalette: boolean) =>
        COMMAND_SOURCES.map((source) => ({
            ...source,
            onSelect: () => {
                setLastAction(source.label)
                setRunCount((prev) => prev + 1)
                if (closesPalette) {
                    setIsPaletteOpen(false)
                }
            },
        }))

    const handleEscape = () => setLastAction('닫기 요청 (Escape)')

    const handlePaletteEscapeKeyDown = (event: KeyboardEvent) => {
        if (event.target instanceof HTMLInputElement && event.target.value !== '') {
            event.preventDefault()
        }
    }

    return (
        <div className='flex max-w-md min-w-0 flex-col gap-5'>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>인라인 · 검색 · 방향키 · Enter</p>
                <Command items={createItems(false)} onEscape={handleEscape} />
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>Popover 안에서 열기</p>
                <div className='flex'>
                    <Popover open={isPaletteOpen} onOpenChange={setIsPaletteOpen}>
                        <PopoverTrigger asChild>
                            <Button variant='outline'>
                                <CommandIcon />
                                명령 팔레트
                                <Kbd>Ctrl+K</Kbd>
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent align='start' className='w-80 max-w-[calc(100vw-2rem)] p-0' onEscapeKeyDown={handlePaletteEscapeKeyDown}>
                            <Command items={createItems(true)} onEscape={() => setIsPaletteOpen(false)} className='border-0' />
                        </PopoverContent>
                    </Popover>
                </div>
            </section>
            <p className='text-xs text-muted-foreground'>
                마지막 동작 <span className='text-foreground'>{lastAction ?? '없음'}</span> · 실행{' '}
                <span className={runCount === 0 ? 'font-mono tabular-nums' : 'font-mono text-foreground tabular-nums'}>{runCount}</span>회
            </p>
        </div>
    )
}
