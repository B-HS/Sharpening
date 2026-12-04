import type { FC } from 'react'
import { GitCommitHorizontal } from 'lucide-react'
import { Avatar, AvatarFallback } from '@shared/ui/avatar'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@shared/ui/hover-card'

const MEMBER_STATS = [
    { label: '배포', value: 24 },
    { label: '리뷰', value: 9 },
    { label: '실패', value: 0 },
] as const

const COMMIT = {
    hash: '8f3c2a1',
    message: 'fix(billing): 청구서 합계 반올림 오류 수정',
    author: '이도윤',
    committedAt: '12월 3일 14:20',
    additions: 128,
    deletions: 42,
} as const

export const HoverCardDemo: FC = () => (
    <div className='flex max-w-2xl flex-col gap-5'>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>구성원 미리보기 · 영역별 패딩</p>
            <div className='text-xs text-muted-foreground'>
                <HoverCard>
                    <HoverCardTrigger asChild>
                        <button type='button' className='font-medium text-foreground underline decoration-border underline-offset-4'>
                            김하린
                        </button>
                    </HoverCardTrigger>
                    <HoverCardContent align='start'>
                        <div className='flex items-center gap-2.5 border-b border-border px-3 py-2.5'>
                            <Avatar>
                                <AvatarFallback>김</AvatarFallback>
                            </Avatar>
                            <div className='flex min-w-0 flex-col'>
                                <p className='truncate text-xs leading-normal font-semibold text-foreground'>김하린</p>
                                <p className='truncate text-2xs leading-normal text-muted-foreground'>플랫폼팀 · 워크스페이스 관리자</p>
                            </div>
                        </div>
                        <dl className='grid grid-cols-3'>
                            {MEMBER_STATS.map(({ label, value }) => (
                                <div key={label} className='flex flex-col gap-1 px-3 py-2 border-l border-border first:border-l-0'>
                                    <dt className='text-2xs text-muted-foreground'>{label}</dt>
                                    <dd
                                        className={
                                            value === 0 ? 'text-sm text-muted-foreground tabular-nums' : 'text-sm text-foreground tabular-nums'
                                        }>
                                        {value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </HoverCardContent>
                </HoverCard>{' '}
                님이 api-gateway 를 production 에 배포했습니다.
            </div>
        </section>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>커밋 미리보기 · 짧은 내용 p-3</p>
            <div className='text-xs text-muted-foreground'>
                main 브랜치에{' '}
                <HoverCard>
                    <HoverCardTrigger asChild>
                        <button type='button' className='font-mono text-foreground underline decoration-border underline-offset-4'>
                            {COMMIT.hash}
                        </button>
                    </HoverCardTrigger>
                    <HoverCardContent align='start' className='p-3'>
                        <p className='flex items-center gap-1.5 text-xs leading-none font-medium text-foreground [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0'>
                            <GitCommitHorizontal />
                            <span className='font-mono'>{COMMIT.hash}</span>
                        </p>
                        <p className='mt-2 text-xs text-foreground'>{COMMIT.message}</p>
                        <p className='mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-2xs text-muted-foreground'>
                            <span>
                                {COMMIT.author} · {COMMIT.committedAt}
                            </span>
                            <span className='text-success tabular-nums'>+{COMMIT.additions}</span>
                            <span className='text-destructive tabular-nums'>-{COMMIT.deletions}</span>
                        </p>
                    </HoverCardContent>
                </HoverCard>{' '}
                커밋이 배포되었습니다.
            </div>
        </section>
    </div>
)
