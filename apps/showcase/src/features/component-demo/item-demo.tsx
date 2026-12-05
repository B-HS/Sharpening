import type { FC } from 'react'
import { ChevronRight, Ellipsis } from 'lucide-react'
import { Avatar, AvatarFallback } from '@shared/ui/avatar'
import { Badge } from '@shared/ui/badge'
import { Button } from '@shared/ui/button'
import { Item } from '@shared/ui/item'

type DeployEvent = { id: string; title: string; description?: string }

const DEPLOY_EVENTS: readonly DeployEvent[] = [
    { id: 'deploy-1', title: '프로덕션 배포 완료', description: 'main · 3분 전' },
    { id: 'deploy-2', title: '스테이징 빌드 대기 중', description: 'release/1.4 · 12분 전' },
    { id: 'deploy-3', title: '헬스체크 통과' },
]

const MEMBERS = [
    { id: 'member-1', name: '김서연', email: 'seoyeon@sharpening.dev', initials: 'KS', role: 'Owner', variant: 'default' },
    { id: 'member-2', name: '박지호', email: 'jiho@sharpening.dev', initials: 'PJ', role: 'Admin', variant: 'secondary' },
    { id: 'member-3', name: '이도윤', email: 'doyoon@sharpening.dev', initials: 'LD', role: 'Viewer', variant: 'outline' },
] as const

const INBOX_COUNT = 12

const ARCHIVE_COUNT = 0

const LONG_TITLE = 'production-seoul-01 클러스터 롤링 업데이트 후 헬스체크 재시도 정책 변경 내역'

export const ItemDemo: FC = () => (
    <div className='flex max-w-xl flex-col gap-5'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>제목 · 설명</p>
            <div className='border border-border'>
                {DEPLOY_EVENTS.map((event) => (
                    <Item key={event.id} title={event.title} description={event.description} />
                ))}
            </div>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>leading 아바타 · trailing 배지</p>
            <div className='border border-border'>
                {MEMBERS.map((member) => (
                    <Item
                        key={member.id}
                        leading={
                            <Avatar>
                                <AvatarFallback>{member.initials}</AvatarFallback>
                            </Avatar>
                        }
                        title={member.name}
                        description={member.email}
                        trailing={<Badge variant={member.variant}>{member.role}</Badge>}
                    />
                ))}
            </div>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>trailing 개수 · 아이콘 버튼 · 긴 제목 말줄임</p>
            <div className='border border-border'>
                <Item
                    title='받은 알림'
                    trailing={
                        <>
                            <span className='text-2xs text-foreground tabular-nums'>{INBOX_COUNT}</span>
                            <ChevronRight className='size-3.5 text-muted-foreground' />
                        </>
                    }
                />
                <Item
                    title='보관된 알림'
                    trailing={
                        <>
                            <span className='text-2xs text-muted-foreground tabular-nums'>{ARCHIVE_COUNT}</span>
                            <ChevronRight className='size-3.5 text-muted-foreground' />
                        </>
                    }
                />
                <Item
                    title={LONG_TITLE}
                    description='변경자 김서연 · 어제 오후 4:20'
                    trailing={
                        <Button variant='ghost' size='icon-xs' aria-label='더보기'>
                            <Ellipsis />
                        </Button>
                    }
                />
            </div>
        </section>
    </div>
)
