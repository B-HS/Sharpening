'use client'

import { useState, type FC } from 'react'
import { Paginator } from '@shared/ui/paginator'

const DEPLOYMENT_PAGE_COUNT = 24

const INITIAL_DEPLOYMENT_PAGE = 7

const ARTICLE_PAGE_COUNT = 12

const ARTICLE_WINDOW_SIZE = 3

const MEMBER_TOTAL = 87

const MEMBERS_PER_PAGE = 20

const MEMBER_PAGE_COUNT = Math.ceil(MEMBER_TOTAL / MEMBERS_PER_PAGE)

export const PaginatorDemo: FC = () => {
    const [deploymentPage, setDeploymentPage] = useState(INITIAL_DEPLOYMENT_PAGE)
    const [articlePage, setArticlePage] = useState(1)
    const [memberPage, setMemberPage] = useState(1)

    const memberRangeStart = (memberPage - 1) * MEMBERS_PER_PAGE + 1
    const memberRangeEnd = Math.min(memberPage * MEMBERS_PER_PAGE, MEMBER_TOTAL)

    return (
        <div className='flex max-w-3xl min-w-0 flex-col gap-5'>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>default · 스마트 윈도우 · 처음 · 끝 이동</p>
                <div className='-m-2 min-w-0 overflow-x-auto overflow-y-hidden p-2'>
                    <Paginator
                        currentPage={deploymentPage}
                        totalPages={DEPLOYMENT_PAGE_COUNT}
                        onPageChange={setDeploymentPage}
                        labels={{ navigation: '배포 기록 페이지 이동' }}
                    />
                </div>
                <p className='text-2xs text-muted-foreground tabular-nums'>
                    배포 기록 <span className='text-foreground'>{deploymentPage}</span> / {DEPLOYMENT_PAGE_COUNT} 페이지
                </p>
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>windowSize 3 · 처음 · 끝 버튼 없음 · getHref 주소와 클라이언트 전환</p>
                <Paginator
                    currentPage={articlePage}
                    totalPages={ARTICLE_PAGE_COUNT}
                    windowSize={ARTICLE_WINDOW_SIZE}
                    hasEdgeButtons={false}
                    getHref={(page) => `?page=${page}`}
                    onPageChange={setArticlePage}
                    labels={{ navigation: '글 목록 페이지 이동' }}
                />
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>단일 페이지 · 이동 비활성</p>
                <Paginator currentPage={1} totalPages={1} labels={{ navigation: '검색 결과 페이지 이동' }} />
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>flush · 카드 푸터 바</p>
                <div className='flex h-10 items-stretch border border-border bg-card'>
                    <span className='flex min-w-0 flex-1 items-center truncate px-3 text-xs text-muted-foreground tabular-nums'>
                        {memberRangeStart}-{memberRangeEnd} / {MEMBER_TOTAL}명
                    </span>
                    <Paginator
                        currentPage={memberPage}
                        totalPages={MEMBER_PAGE_COUNT}
                        variant='flush'
                        hasEdgeButtons={false}
                        onPageChange={setMemberPage}
                        labels={{ navigation: '멤버 목록 페이지 이동' }}
                        className='shrink-0'
                    />
                </div>
            </section>
        </div>
    )
}
