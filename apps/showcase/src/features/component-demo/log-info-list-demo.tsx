import type { FC } from 'react'
import { Clock, GitBranch, GitCommitHorizontal, Globe, Hammer, Server, Timer, User } from 'lucide-react'
import { LogInfoList } from '@shared/ui/log-info-list'

const DEPLOYMENT_ITEMS = [
    { id: 'environment', icon: <Server />, label: '환경', value: 'production' },
    { id: 'branch', icon: <GitBranch />, label: '브랜치', value: 'release/2026.12', isMono: true },
    { id: 'started', icon: <Clock />, label: '시작 시각', value: '2026-12-04 14:32:08', isMono: true },
    { id: 'duration', icon: <Timer />, label: '소요 시간', value: '2분 14초' },
    { id: 'author', icon: <User />, label: '배포자', value: '김도윤' },
] as const

const LINKED_ITEMS = [
    {
        id: 'commit',
        icon: <GitCommitHorizontal />,
        label: '커밋',
        value: '8f3c2a1',
        href: 'https://git.example.com/platform/console/commit/8f3c2a1',
        isMono: true,
    },
    { id: 'build', icon: <Hammer />, label: '빌드 로그', value: '#2041', href: 'https://ci.example.com/builds/2041', isMono: true },
    { id: 'domain', icon: <Globe />, value: 'console.example.com', href: 'https://console.example.com', isMono: true },
] as const

export const LogInfoListDemo: FC = () => (
    <div className='grid max-w-4xl items-start gap-4 lg:grid-cols-2'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>아이콘 · 라벨 · 값 · 모노 값</p>
            <LogInfoList items={DEPLOYMENT_ITEMS} />
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>링크 값 · 라벨 없는 행</p>
            <LogInfoList items={LINKED_ITEMS} />
        </section>
    </div>
)
