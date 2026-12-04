'use client'

import { useState, type FC } from 'react'
import { Bell, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { Alert, AlertDescription, AlertTitle } from '@shared/ui/alert'
import { Button } from '@shared/ui/button'
import { Calendar } from '@shared/ui/calendar'
import { ScrollArea } from '@shared/ui/scroll-area'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@shared/ui/sheet'
import { Spinner } from '@shared/ui/spinner'
import { Toggle } from '@shared/ui/toggle'
import { Tooltip, TooltipContent, TooltipTrigger } from '@shared/ui/tooltip'

export const ConsoleHeaderActions: FC = () => {
    const [isLiveMode, setIsLiveMode] = useState(true)
    const [incidentDate, setIncidentDate] = useState<Date>(new Date(2026, 11, 3))

    return (
        <div className='flex h-full shrink-0 items-stretch'>
            <Toggle
                size='bar'
                pressed={isLiveMode}
                onPressedChange={setIsLiveMode}
                aria-label='실시간 스트림'
                className='border-r-0 border-l border-border'>
                {isLiveMode && <Spinner className='size-3 text-current' />}
                <span>LIVE</span>
            </Toggle>

            <Tooltip>
                <TooltipTrigger asChild>
                    <Button
                        variant='outline'
                        size='bar-icon'
                        aria-label='메트릭 새로고침'
                        className='border-r-0 border-l border-border'
                        onClick={() => toast.success('클러스터 메트릭을 동기화했습니다.', { description: 'ap-northeast-2 · P95 12ms' })}>
                        <RefreshCw className='size-3.5' />
                    </Button>
                </TooltipTrigger>
                <TooltipContent>메트릭 새로고침</TooltipContent>
            </Tooltip>

            <Sheet>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <SheetTrigger asChild>
                            <Button
                                variant='outline'
                                size='bar-icon'
                                aria-label='활성 인시던트 시트 열기'
                                className='border-r-0 border-l border-border'>
                                <Bell className='size-3.5' />
                            </Button>
                        </SheetTrigger>
                    </TooltipTrigger>
                    <TooltipContent>활성 인시던트 및 지연 이력</TooltipContent>
                </Tooltip>
                <SheetContent>
                    <SheetHeader>
                        <SheetTitle>활성 인시던트</SheetTitle>
                        <SheetDescription>선택한 일자 기준 경고 및 지연 이력</SheetDescription>
                    </SheetHeader>
                    <ScrollArea className='flex-1 p-3'>
                        <div className='flex flex-col gap-3'>
                            <Alert variant='warning'>
                                <AlertTitle>billing-worker 응답 지연</AlertTitle>
                                <AlertDescription>P95 지연이 142ms로 임계치(100ms)를 초과했습니다.</AlertDescription>
                            </Alert>
                            <Calendar selected={incidentDate} onSelect={setIncidentDate} className='w-full' />
                        </div>
                    </ScrollArea>
                </SheetContent>
            </Sheet>
        </div>
    )
}
