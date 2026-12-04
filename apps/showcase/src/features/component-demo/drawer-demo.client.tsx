'use client'

import { useState, type FC } from 'react'
import { RotateCw, ScrollText } from 'lucide-react'
import { Button } from '@shared/ui/button'
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from '@shared/ui/drawer'

const BUILD_LOGS = [
    { time: '14:20:03', message: 'main@8f3c2a1 커밋을 가져왔습니다' },
    { time: '14:20:05', message: '의존성 412개를 캐시에서 복원했습니다' },
    { time: '14:20:41', message: '타입 검사를 통과했습니다' },
    { time: '14:21:18', message: '정적 페이지 86개를 생성했습니다' },
    { time: '14:21:26', message: '빌드 산출물 3.8MB를 업로드했습니다' },
    { time: '14:21:30', message: 'ap-northeast-2 에 배포를 시작했습니다' },
    { time: '14:21:52', message: '헬스체크 3회를 통과했습니다' },
    { time: '14:21:53', message: 'production 트래픽을 새 버전으로 전환했습니다' },
] as const

export const DrawerDemo: FC = () => {
    const [isOpen, setIsOpen] = useState(false)
    const [redeployCount, setRedeployCount] = useState(0)

    const handleRedeploy = () => {
        setRedeployCount((previous) => previous + 1)
        setIsOpen(false)
    }

    return (
        <div className='flex flex-wrap items-center gap-3'>
            <Drawer open={isOpen} onOpenChange={setIsOpen}>
                <DrawerTrigger asChild>
                    <Button variant='outline'>
                        <ScrollText />
                        빌드 로그
                    </Button>
                </DrawerTrigger>
                <DrawerContent>
                    <DrawerHeader>
                        <DrawerTitle>api-gateway #128 빌드 로그</DrawerTitle>
                        <DrawerDescription>손잡이를 아래로 끌거나 닫기 버튼을 눌러 닫습니다.</DrawerDescription>
                    </DrawerHeader>
                    <ol className='flex flex-col gap-1.5 overflow-y-auto p-4 font-mono text-2xs'>
                        {BUILD_LOGS.map(({ time, message }) => (
                            <li key={time} className='flex min-w-0 gap-3'>
                                <span className='shrink-0 text-muted-foreground tabular-nums'>{time}</span>
                                <span className='min-w-0 text-foreground'>{message}</span>
                            </li>
                        ))}
                    </ol>
                    <DrawerFooter>
                        <DrawerClose asChild>
                            <Button variant='ghost' size='sm'>
                                닫기
                            </Button>
                        </DrawerClose>
                        <Button size='sm' onClick={handleRedeploy}>
                            <RotateCw />
                            재배포
                        </Button>
                    </DrawerFooter>
                </DrawerContent>
            </Drawer>
            <p className='text-xs text-muted-foreground'>
                재배포 요청{' '}
                <span className={redeployCount === 0 ? 'text-muted-foreground tabular-nums' : 'text-foreground tabular-nums'}>{redeployCount}</span>건
            </p>
        </div>
    )
}
