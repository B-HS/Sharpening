import type { FC } from 'react'
import { Avatar, AvatarFallback } from '@shared/ui/avatar'
import { Badge } from '@shared/ui/badge'
import { Button } from '@shared/ui/button'
import { ButtonGroup } from '@shared/ui/button-group'
import { DirectionProvider } from '@shared/ui/direction'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@shared/ui/tabs'
import { ToggleGroup, ToggleGroupItem } from '@shared/ui/toggle-group'

const DIRECTIONS = [
    { dir: 'ltr', label: 'ltr · 왼쪽에서 오른쪽' },
    { dir: 'rtl', label: 'rtl · 오른쪽에서 왼쪽' },
] as const

const MEMBERS = [
    { initials: 'KS', name: '김서연', role: 'OWNER', variant: 'signal' },
    { initials: 'PJ', name: '박지훈', role: 'DEPLOY', variant: 'secondary' },
] as const

const RANGES = ['1H', '24H', '7D'] as const

const DEFAULT_RANGE = '24H'

const MEMBER_ACTIONS = ['초대', '권한', '내보내기'] as const

export const DirectionDemo: FC = () => (
    <div className='grid max-w-4xl gap-4 lg:grid-cols-2'>
        {DIRECTIONS.map((direction) => (
            <section key={direction.dir} className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>{direction.label}</p>
                <DirectionProvider dir={direction.dir}>
                    <div className='flex flex-col gap-2'>
                        <Tabs defaultValue='members' className='border border-border bg-card'>
                            <TabsList variant='fitted'>
                                <TabsTrigger value='members'>구성원</TabsTrigger>
                                <TabsTrigger value='deployments'>배포</TabsTrigger>
                                <TabsTrigger value='settings'>설정</TabsTrigger>
                            </TabsList>
                            <TabsContent value='members'>
                                {MEMBERS.map((member) => (
                                    <div key={member.initials} className='flex h-12 items-center gap-3 border-b border-border px-3 last:border-b-0'>
                                        <Avatar>
                                            <AvatarFallback>{member.initials}</AvatarFallback>
                                        </Avatar>
                                        <span className='min-w-0 flex-1 truncate text-xs'>{member.name}</span>
                                        <Badge variant={member.variant}>{member.role}</Badge>
                                    </div>
                                ))}
                            </TabsContent>
                            <TabsContent value='deployments' className='p-3 text-xs text-muted-foreground'>
                                최근 배포 기록을 표시합니다.
                            </TabsContent>
                            <TabsContent value='settings' className='p-3 text-xs text-muted-foreground'>
                                워크스페이스 이름과 기본 언어를 설정합니다.
                            </TabsContent>
                        </Tabs>
                        <div className='flex flex-wrap items-center gap-2'>
                            <ToggleGroup type='single' defaultValue={DEFAULT_RANGE} aria-label={`집계 구간 · ${direction.dir}`}>
                                {RANGES.map((range) => (
                                    <ToggleGroupItem key={range} value={range}>
                                        {range}
                                    </ToggleGroupItem>
                                ))}
                            </ToggleGroup>
                            <ButtonGroup aria-label={`구성원 동작 · ${direction.dir}`}>
                                {MEMBER_ACTIONS.map((action) => (
                                    <Button key={action} variant='outline'>
                                        {action}
                                    </Button>
                                ))}
                            </ButtonGroup>
                        </div>
                    </div>
                </DirectionProvider>
            </section>
        ))}
    </div>
)
