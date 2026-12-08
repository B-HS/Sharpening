import type { FC } from 'react'
import { Activity, BookOpen, GitBranch, LayoutGrid } from 'lucide-react'
import { LinkGroup } from '@shared/ui/link-group'

const PROJECT_LINKS = [
    { id: 'repository', label: '저장소', href: 'https://git.example.com/platform/console', icon: <GitBranch /> },
    { id: 'docs', label: '문서', href: 'https://docs.example.com/console', icon: <BookOpen /> },
    { id: 'status', label: '상태 페이지', href: 'https://status.example.com', icon: <Activity /> },
] as const

const MIXED_LINKS = [
    { id: 'catalog', label: '컴포넌트 목록', href: '../components', icon: <LayoutGrid />, isExternal: false },
    { id: 'repository', label: '저장소', href: 'https://git.example.com/platform/console', icon: <GitBranch /> },
    { id: 'changelog', label: '변경 기록', href: 'https://docs.example.com/changelog' },
] as const

export const LinkGroupDemo: FC = () => (
    <div className='flex max-w-xl flex-col gap-5'>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>bordered · 아이콘 전용(툴팁) · 라벨 표시</p>
            <div className='flex flex-wrap items-center gap-2'>
                <LinkGroup links={PROJECT_LINKS} aria-label='프로젝트 링크' />
                <LinkGroup links={PROJECT_LINKS} showLabels aria-label='프로젝트 링크 · 라벨' />
            </div>
        </section>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>내부 링크 · 기본 아이콘</p>
            <div className='flex flex-wrap items-center gap-2'>
                <LinkGroup links={MIXED_LINKS} aria-label='바로가기' />
                <LinkGroup links={MIXED_LINKS} showLabels aria-label='바로가기 · 라벨' />
            </div>
        </section>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>flush · 바 높이 채움</p>
            <div className='flex h-10 items-stretch border border-border bg-card'>
                <span className='flex min-w-0 flex-1 items-center truncate px-3 text-xs font-semibold text-foreground'>sharpening-console</span>
                <div className='w-36 shrink-0 border-s border-border'>
                    <LinkGroup links={PROJECT_LINKS} variant='flush' aria-label='콘솔 링크' />
                </div>
            </div>
            <div className='h-9 border border-border bg-card'>
                <LinkGroup links={PROJECT_LINKS} variant='flush' showLabels aria-label='콘솔 링크 · 라벨' />
            </div>
        </section>
    </div>
)
