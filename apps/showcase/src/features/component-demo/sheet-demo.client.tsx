'use client'

import { useState, type FC } from 'react'
import { PanelLeft, RotateCw, X } from 'lucide-react'
import { Button } from '@shared/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@shared/ui/sheet'

const SHEET_SIDES = ['right', 'left', 'top', 'bottom'] as const

const DEPLOYMENT_DETAILS = [
    { label: '서비스', value: 'api-gateway' },
    { label: '환경', value: 'production' },
    { label: '리전', value: 'ap-northeast-2' },
    { label: '커밋', value: '8f3c2a1' },
    { label: '배포 시각', value: '12월 3일 14:21' },
] as const

const NAV_ITEMS = ['개요', '배포', '도메인', '환경 변수', '설정'] as const

export const SheetDemo: FC = () => {
    const [redeployCount, setRedeployCount] = useState(0)
    const [activeNavItem, setActiveNavItem] = useState<(typeof NAV_ITEMS)[number]>('개요')

    return (
        <div className='flex flex-col gap-5'>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>방향 · side</p>
                <div className='flex flex-wrap items-center gap-2'>
                    {SHEET_SIDES.map((side) => (
                        <Sheet key={side}>
                            <SheetTrigger asChild>
                                <Button variant='outline'>{side}</Button>
                            </SheetTrigger>
                            <SheetContent side={side}>
                                <SheetHeader>
                                    <SheetTitle>배포 상세</SheetTitle>
                                    <SheetDescription>api-gateway 의 최근 production 배포 정보입니다.</SheetDescription>
                                </SheetHeader>
                                <dl className='grid min-h-0 grid-cols-[repeat(auto-fit,minmax(8rem,1fr))] gap-x-4 gap-y-3 overflow-y-auto p-4 text-xs'>
                                    {DEPLOYMENT_DETAILS.map(({ label, value }) => (
                                        <div key={label} className='flex min-w-0 flex-col gap-1'>
                                            <dt className='text-2xs text-muted-foreground'>{label}</dt>
                                            <dd className='truncate font-mono text-foreground'>{value}</dd>
                                        </div>
                                    ))}
                                </dl>
                                <SheetFooter>
                                    <SheetClose asChild>
                                        <Button variant='ghost' size='sm'>
                                            닫기
                                        </Button>
                                    </SheetClose>
                                    <SheetClose asChild>
                                        <Button size='sm' onClick={() => setRedeployCount((previous) => previous + 1)}>
                                            <RotateCw />
                                            재배포
                                        </Button>
                                    </SheetClose>
                                </SheetFooter>
                            </SheetContent>
                        </Sheet>
                    ))}
                </div>
                <p className='text-xs text-muted-foreground'>
                    재배포 요청{' '}
                    <span className={redeployCount === 0 ? 'text-muted-foreground tabular-nums' : 'text-foreground tabular-nums'}>
                        {redeployCount}
                    </span>
                    건
                </p>
            </section>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>바 헤더 · 기본 닫기 버튼 끔</p>
                <div className='flex flex-wrap items-center gap-3'>
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button variant='outline'>
                                <PanelLeft />
                                탐색 메뉴
                            </Button>
                        </SheetTrigger>
                        <SheetContent side='left' hasCloseButton={false}>
                            <div className='flex h-10 shrink-0 items-stretch border-b border-border'>
                                <SheetTitle className='min-w-0 flex-1 self-center truncate px-4 leading-normal'>sharpening-console</SheetTitle>
                                <SheetClose asChild>
                                    <Button variant='ghost' size='bar-icon' className='border-s border-border' aria-label='닫기'>
                                        <X />
                                    </Button>
                                </SheetClose>
                            </div>
                            <SheetDescription className='px-4 pt-3 pb-2'>이동할 화면을 고르세요.</SheetDescription>
                            <nav className='flex flex-col gap-0.5 overflow-y-auto px-2 pb-2'>
                                {NAV_ITEMS.map((item) => (
                                    <SheetClose key={item} asChild>
                                        <Button
                                            variant='ghost'
                                            className={item === activeNavItem ? 'justify-start bg-muted' : 'justify-start text-muted-foreground'}
                                            aria-current={item === activeNavItem ? 'page' : undefined}
                                            onClick={() => setActiveNavItem(item)}>
                                            {item}
                                        </Button>
                                    </SheetClose>
                                ))}
                            </nav>
                        </SheetContent>
                    </Sheet>
                    <p className='text-xs text-muted-foreground'>
                        현재 화면 <span className='text-foreground'>{activeNavItem}</span>
                    </p>
                </div>
            </section>
        </div>
    )
}
