import type { FC } from 'react'
import { Ellipsis } from 'lucide-react'
import { Avatar, AvatarFallback } from '@shared/ui/avatar'
import { Badge } from '@shared/ui/badge'
import { Button } from '@shared/ui/button'
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@shared/ui/card'

const MEMBERS = [
    { initials: 'KS', name: '김서연', email: 'seoyeon@sharpening.dev', role: 'OWNER', variant: 'signal' },
    { initials: 'PJ', name: '박지훈', email: 'jihun@sharpening.dev', role: 'DEPLOY', variant: 'secondary' },
] as const

const STATS = [
    { label: '이번 주 배포', value: 12 },
    { label: '실패한 배포', value: 0 },
    { label: '평균 빌드(초)', value: 57 },
    { label: '활성 구성원', value: 8 },
] as const

export const CardDemo: FC = () => (
    <div className='flex flex-col gap-5'>
        <div className='grid max-w-4xl gap-4 lg:grid-cols-2'>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>기본 구성 · Header · Content · Footer</p>
                <Card className='flex-1'>
                    <CardHeader>
                        <CardTitle>프로덕션 배포</CardTitle>
                        <CardDescription>main 브랜치의 최신 커밋을 프로덕션에 배포합니다.</CardDescription>
                    </CardHeader>
                    <CardContent className='flex-1 text-xs text-muted-foreground'>
                        변경된 파일 <span className='text-foreground tabular-nums'>12</span>개 · 예상 소요 시간{' '}
                        <span className='text-foreground tabular-nums'>57</span>초
                    </CardContent>
                    <CardFooter className='justify-end'>
                        <Button variant='ghost' size='sm'>
                            취소
                        </Button>
                        <Button size='sm'>배포</Button>
                    </CardFooter>
                </Card>
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>바 헤더 · CardAction · 목록 · 바 푸터</p>
                <Card className='flex-1'>
                    <CardHeader className='h-10 flex-row items-stretch gap-2 py-0 ps-3 pe-0'>
                        <div className='flex min-w-0 items-center gap-2'>
                            <CardTitle>활성 구성원</CardTitle>
                            <span className='font-mono text-2xs leading-none text-muted-foreground tabular-nums'>({MEMBERS.length})</span>
                        </div>
                        <CardAction className='items-stretch gap-0'>
                            <Button variant='ghost' size='bar-icon' className='border-s border-border' aria-label='구성원 메뉴'>
                                <Ellipsis />
                            </Button>
                        </CardAction>
                    </CardHeader>
                    <CardContent className='p-0'>
                        {MEMBERS.map((member) => (
                            <div key={member.email} className='flex h-12 items-center gap-3 border-b border-border px-3 last:border-b-0'>
                                <Avatar>
                                    <AvatarFallback>{member.initials}</AvatarFallback>
                                </Avatar>
                                <div className='flex min-w-0 flex-1 flex-col gap-0.5'>
                                    <span className='truncate text-xs leading-4'>{member.name}</span>
                                    <span className='truncate text-2xs leading-4 text-muted-foreground'>{member.email}</span>
                                </div>
                                <Badge variant={member.variant}>{member.role}</Badge>
                            </div>
                        ))}
                    </CardContent>
                    <CardFooter className='h-9 items-stretch justify-between py-0 ps-3 pe-0'>
                        <span className='flex min-w-0 items-center truncate text-2xs leading-none text-muted-foreground'>
                            권한은 실시간으로 동기화됩니다.
                        </span>
                        <Button variant='ghost' size='bar-sm' className='border-s border-border'>
                            초대
                        </Button>
                    </CardFooter>
                </Card>
            </section>
        </div>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>격자 · 부모 gap-px bg-border + 자식 border-0</p>
            <div className='grid max-w-4xl grid-cols-2 gap-px border border-border bg-border lg:grid-cols-4'>
                {STATS.map((stat) => (
                    <Card key={stat.label} className='border-0'>
                        <CardContent className='flex flex-col gap-1'>
                            <span className='text-2xs text-muted-foreground'>{stat.label}</span>
                            <span
                                className={
                                    stat.value === 0
                                        ? 'text-lg font-semibold text-muted-foreground tabular-nums'
                                        : 'text-lg font-semibold tabular-nums'
                                }>
                                {stat.value}
                            </span>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </section>
    </div>
)
