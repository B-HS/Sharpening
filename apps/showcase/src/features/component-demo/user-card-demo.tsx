import type { FC } from 'react'
import { BookOpen, GitBranch, Mail } from 'lucide-react'
import { UserCard } from '@shared/ui/user-card'

const MAINTAINER_STATS = [
    { label: '배포', value: 128 },
    { label: '리뷰', value: 46 },
    { label: '장애', value: 0 },
] as const

const MAINTAINER_LINKS = [
    { id: 'repository', label: '저장소', href: 'https://git.example.com/platform/console', icon: <GitBranch /> },
    { id: 'runbook', label: '운영 문서', href: 'https://docs.example.com/runbook', icon: <BookOpen /> },
    { id: 'mail', label: '이메일 보내기', href: 'mailto:doyun.kim@example.com', icon: <Mail /> },
] as const

export const UserCardDemo: FC = () => (
    <div className='grid max-w-4xl items-start gap-4 lg:grid-cols-2'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>통계 · 링크 바 포함</p>
            <UserCard
                name='김도윤'
                handle='@doyun.kim'
                roleLabel='관리자'
                bio='결제 워크스페이스의 배포 파이프라인과 릴리스 일정을 관리합니다.'
                stats={MAINTAINER_STATS}
                links={MAINTAINER_LINKS}
            />
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>머리 영역만 · avatarFallback 지정</p>
            <UserCard
                name='배포 자동화'
                handle='@release-bot'
                roleLabel='봇'
                avatarFallback='CI'
                bio='main 브랜치에 병합되면 스테이징 배포를 시작합니다.'
            />
        </section>
    </div>
)
