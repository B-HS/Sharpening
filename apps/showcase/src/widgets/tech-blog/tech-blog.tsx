import Link from 'next/link'
import { Calendar, Code2, FileText, GitBranch, Globe, Mail, Terminal } from 'lucide-react'
import type { FC } from 'react'
import {
    BLOG_CATEGORIES,
    BLOG_POSTS,
    BLOG_SERIES_CARDS,
    BLOG_TAGS,
    INITIAL_ARTICLE_MARKDOWN,
    INITIAL_BLOG_COMMENTS,
    INITIAL_LOG_FEED_ENTRIES,
    SAMPLE_LIGHTBOX_IMAGES,
} from '@entities/blog/blog.constant'
import { BlogArchiveExplorer } from '@features/tech-blog/blog-archive-explorer.client'
import { HorizontalSeriesStrip } from '@features/tech-blog/horizontal-series-strip.client'
import { InteractiveCommunityPanel } from '@features/tech-blog/interactive-community-panel.client'
import { MarkdownStudioPanel } from '@features/tech-blog/markdown-studio-panel.client'
import { SITE_BASE_PATH } from '@shared/constants/site-base-path'
import { Badge } from '@shared/ui/badge'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@shared/ui/breadcrumb'
import { GoToTopRail } from '@shared/ui/go-to-top'
import { LinkGroup } from '@shared/ui/link-group'
import { LogInfoList } from '@shared/ui/log-info-list'
import { MediaImage } from '@shared/ui/media-image'
import { UserCard } from '@shared/ui/user-card'

const AUTHOR_LINKS = [
    { id: 'github', label: 'GitHub 저장소', href: 'https://github.com', icon: <GitBranch /> },
    { id: 'portal', label: '개발자 포털', href: `${SITE_BASE_PATH}/examples/developer-portal`, icon: <Code2 />, isExternal: false },
    { id: 'web', label: 'Sharpening 홈', href: `${SITE_BASE_PATH}/`, icon: <Globe />, isExternal: false },
    { id: 'mail', label: '이메일 문의', href: 'mailto:ops@sharpening.local', icon: <Mail />, isExternal: true },
] as const

const BLOG_META_ITEMS = [
    { id: 'repo', icon: <GitBranch />, label: '원본 출처', value: 'bblog · scrollbar-toc', isMono: true },
    { id: 'updated', icon: <Calendar />, label: '최종 동기화', value: '2026-12-03', isMono: true },
    { id: 'components', icon: <FileText />, label: '편입 컴포넌트', value: '15종 (총 81종)', isMono: true },
    { id: 'engine', icon: <Terminal />, label: '스크롤 엔진', value: 'RAF 2D Physics', isMono: true },
] as const

export const TechBlog: FC = () => (
    <div className='flex min-h-0 flex-1 flex-col'>
        <div className='flex h-sub-bar shrink-0 items-stretch justify-between border-b border-border bg-card px-0'>
            <div className='flex min-w-0 items-stretch'>
                <div className='flex w-36 shrink-0 items-center border-e border-border px-3.5 md:w-rail'>
                    <span className='truncate font-mono text-2xs font-semibold tracking-tight text-foreground'>BBLOG STUDIO</span>
                </div>
                <div className='flex min-w-0 items-center gap-3 px-3.5'>
                    <h1 className='truncate text-xs font-semibold text-foreground'>기술 블로그 & 마크다운 스튜디오</h1>
                    <Breadcrumb className='hidden md:block'>
                        <BreadcrumbList>
                            <BreadcrumbItem>
                                <BreadcrumbLink asChild>
                                    <Link href='/'>Sharpening</Link>
                                </BreadcrumbLink>
                            </BreadcrumbItem>
                            <BreadcrumbSeparator />
                            <BreadcrumbItem>
                                <BreadcrumbPage>tech-blog</BreadcrumbPage>
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb>
                </div>
            </div>
            <div className='hidden items-center gap-2 border-s border-border px-3 sm:flex'>
                <Badge variant='signal'>bblog + scrollbar-toc</Badge>
            </div>
        </div>

        <div className='flex min-h-0 flex-1 flex-col lg:flex-row'>
            <aside
                aria-label='작성자 프로필 및 메타 정보'
                className='flex shrink-0 flex-col border-b border-border bg-sidebar lg:w-rail lg:border-e lg:border-b-0'>
                <UserCard
                    name='Hyunseok Byun'
                    handle='@sharpening-author'
                    roleLabel='MAINTAINER'
                    bio='초저반경·무그림자 에지 디자인 시스템과 고성능 웹 인터랙션을 설계합니다.'
                    stats={[
                        { label: 'POSTS', value: BLOG_POSTS.length },
                        { label: 'SERIES', value: BLOG_SERIES_CARDS.length },
                        { label: 'LOGS', value: INITIAL_LOG_FEED_ENTRIES.length },
                    ]}
                    links={AUTHOR_LINKS}
                    className='border-0 border-b border-border'
                />

                <div className='border-b border-border bg-card p-3'>
                    <p className='sp-eyebrow mb-2'>FEATURED DIAGRAM</p>
                    <MediaImage
                        src={SAMPLE_LIGHTBOX_IMAGES[0].url}
                        alt={SAMPLE_LIGHTBOX_IMAGES[0].alt ?? '직교 그리드 다이어그램'}
                        containerClassName='border border-border'
                        className='h-auto w-full object-cover'
                    />
                </div>

                <LogInfoList items={BLOG_META_ITEMS} className='border-0 border-b border-border' />

                <div className='mt-auto border-t border-border bg-card p-3'>
                    <p className='sp-eyebrow mb-2'>QUICK LINKS</p>
                    <LinkGroup
                        links={AUTHOR_LINKS}
                        variant='bordered'
                        showLabels
                        className='w-full flex-col [&>a]:border-e-0 [&>a]:border-b [&>a]:last:border-b-0'
                    />
                </div>
            </aside>

            <div className='flex min-w-0 flex-1 flex-col bg-background'>
                <HorizontalSeriesStrip series={BLOG_SERIES_CARDS} />
                <BlogArchiveExplorer categories={BLOG_CATEGORIES} initialTags={BLOG_TAGS} posts={BLOG_POSTS} />
                <MarkdownStudioPanel initialMarkdown={INITIAL_ARTICLE_MARKDOWN} />
                <InteractiveCommunityPanel
                    initialComments={INITIAL_BLOG_COMMENTS}
                    initialLogs={INITIAL_LOG_FEED_ENTRIES}
                    galleryImages={SAMPLE_LIGHTBOX_IMAGES}
                />
            </div>

            <div aria-hidden='true' data-slot='scrollbar-toc-rail' className='hidden w-10 shrink-0 border-s border-border bg-sidebar lg:block' />
        </div>
        <GoToTopRail />
    </div>
)
