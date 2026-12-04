import type { FC } from 'react'
import { PostCard } from '@shared/ui/post-card'

const POSTS = [
    {
        id: 'deploy-approval',
        title: '운영 배포 2인 승인 정책을 도입합니다',
        category: '공지',
        updatedAt: '2026-12-03',
        readTimeLabel: '3분',
        excerpt: '12월 9일부터 운영 환경 배포는 서로 다른 두 명의 승인이 있어야 진행됩니다. 긴급 배포 예외 절차도 함께 안내합니다.',
        tags: ['배포', '정책'],
        isNotice: true,
        isHidden: false,
    },
    {
        id: 'preview-cache',
        title: '미리보기 환경 빌드 캐시를 리전별로 분리한 과정',
        category: '엔지니어링',
        updatedAt: '2026-11-28',
        readTimeLabel: '8분',
        excerpt: '캐시 키에 리전과 런타임 버전을 함께 넣어 적중률을 41%에서 87%로 올린 과정을 정리했습니다.',
        tags: ['빌드', '캐시', '미리보기'],
        isNotice: false,
        isHidden: false,
    },
    {
        id: 'editor-ime',
        title: '문서 편집기 한국어 입력 지연 개선',
        category: '릴리스 노트',
        updatedAt: '2026-11-21',
        readTimeLabel: '2분',
        excerpt: undefined,
        tags: [],
        isNotice: false,
        isHidden: false,
    },
    {
        id: 'billing-migration',
        title: '결제 시스템 이전 회고 초안',
        category: '회고',
        updatedAt: '2026-11-14',
        readTimeLabel: undefined,
        excerpt: '이전 기간 동안 발생한 청구 지연 두 건의 원인과 재발 방지 계획을 정리하는 중입니다.',
        tags: ['결제'],
        isNotice: false,
        isHidden: true,
    },
] as const

const FEATURED_POST = POSTS[1]

export const PostCardDemo: FC = () => (
    <div className='flex min-w-0 flex-col gap-5'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>헤어라인 격자 · 공지 · 기본 · 요약 · 태그 없음 · 숨김</p>
            <div className='grid grid-cols-1 gap-px border border-border bg-border md:grid-cols-2 5xl:grid-cols-4'>
                {POSTS.map((post) => (
                    <PostCard
                        key={post.id}
                        title={post.title}
                        href={`#post-${post.id}`}
                        category={post.category}
                        updatedAt={post.updatedAt}
                        readTimeLabel={post.readTimeLabel}
                        excerpt={post.excerpt}
                        tags={post.tags}
                        isNotice={post.isNotice}
                        isHidden={post.isHidden}
                        className='border-0'
                    />
                ))}
            </div>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>단독 배치 · 기본 테두리</p>
            <PostCard
                title={FEATURED_POST.title}
                href={`#post-${FEATURED_POST.id}`}
                category={FEATURED_POST.category}
                updatedAt={FEATURED_POST.updatedAt}
                readTimeLabel={FEATURED_POST.readTimeLabel}
                excerpt={FEATURED_POST.excerpt}
                tags={FEATURED_POST.tags}
                className='max-w-md'
            />
        </section>
    </div>
)
