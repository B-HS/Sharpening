import type { FC } from 'react'
import { GitBranch, RefreshCw, ScrollText, Settings } from 'lucide-react'
import { Button } from '@shared/ui/button'
import { Kbd } from '@shared/ui/kbd'
import { Tooltip, TooltipContent, TooltipTrigger } from '@shared/ui/tooltip'

const TOOLBAR_ACTIONS = [
    { label: '메트릭 새로고침', icon: RefreshCw },
    { label: '빌드 로그', icon: ScrollText },
    { label: '서비스 설정', icon: Settings },
] as const

const TOOLTIP_SIDES = [
    { side: 'top', label: '위쪽에 표시합니다' },
    { side: 'right', label: '오른쪽에 표시합니다' },
    { side: 'bottom', label: '아래쪽에 표시합니다' },
    { side: 'left', label: '왼쪽에 표시합니다' },
] as const

export const TooltipDemo: FC = () => (
    <div className='flex max-w-2xl flex-col gap-5'>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>바 아이콘 셀 · aria-label 과 함께</p>
            <div className='flex h-10 items-stretch border border-border bg-card'>
                <span className='flex min-w-0 flex-1 items-center truncate px-3 text-xs font-semibold text-foreground'>api-gateway</span>
                {TOOLBAR_ACTIONS.map(({ label, icon: Icon }) => (
                    <Tooltip key={label}>
                        <TooltipTrigger asChild>
                            <Button variant='ghost' size='bar-icon' className='border-l border-border' aria-label={label}>
                                <Icon />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>{label}</TooltipContent>
                    </Tooltip>
                ))}
            </div>
        </section>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>방향 · side</p>
            <div className='flex flex-wrap items-center gap-2'>
                {TOOLTIP_SIDES.map(({ side, label }) => (
                    <Tooltip key={side}>
                        <TooltipTrigger asChild>
                            <Button variant='outline'>{side}</Button>
                        </TooltipTrigger>
                        <TooltipContent side={side}>{label}</TooltipContent>
                    </Tooltip>
                ))}
            </div>
        </section>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>아이콘과 텍스트 · 키 표시</p>
            <div className='flex flex-wrap items-center gap-2'>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant='outline'>
                            <GitBranch />
                            main
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        <GitBranch />
                        main 브랜치 · 3분 전 배포
                    </TooltipContent>
                </Tooltip>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button>저장</Button>
                    </TooltipTrigger>
                    <TooltipContent>
                        변경 사항 저장
                        <Kbd>Ctrl+S</Kbd>
                    </TooltipContent>
                </Tooltip>
            </div>
        </section>
    </div>
)
