'use client'

import { useRef, useState, type FC } from 'react'
import { toast } from 'sonner'
import { LogFeed, type LogFeedEntry } from '@shared/ui/log-feed'

const AUTHOR_NAME = '김도윤'

const LOAD_MORE_DELAY_MS = 800

const createChartSrc = (title: string, linePath: string) =>
    `data:image/svg+xml,${encodeURIComponent(
        `<svg xmlns='http://www.w3.org/2000/svg' width='640' height='480' viewBox='0 0 640 480' fill='none' stroke='GrayText' stroke-width='4'><path d='M0 136H640'/><path d='${linePath}'/><text x='48' y='100' fill='GrayText' stroke='none' font-family='sans-serif' font-size='56'>${title}</text></svg>`,
    )}`

const INITIAL_ENTRIES: readonly LogFeedEntry[] = [
    {
        id: 'log-3',
        authorName: AUTHOR_NAME,
        createdAtLabel: '2026. 12. 04 14:32',
        body: '결제 워크스페이스 운영 배포를 마쳤습니다. 응답 지연 경보는 배포 직후 2분 동안만 발생했습니다.',
        images: [
            {
                id: 'latency',
                url: createChartSrc('응답 지연 추이', 'M48 400L176 384L272 312L320 200L368 376L480 392L592 384'),
                alt: '배포 전후 30분 동안의 응답 지연 추이 그래프',
                caption: '응답 지연 추이 · 배포 전후 30분',
            },
            {
                id: 'errors',
                url: createChartSrc('오류율', 'M48 416L160 408L256 392L304 248L352 400L480 412L592 416'),
                alt: '서비스별 5xx 오류 비율 그래프',
                caption: '오류율 · 서비스별 5xx 비율',
            },
        ],
    },
    {
        id: 'log-2',
        authorName: '박서연',
        createdAtLabel: '2026. 12. 04 11:05',
        body: '스테이징에서 결제 위젯 회귀 테스트 42건을 모두 통과했습니다.',
    },
]

const OLDER_ENTRIES: readonly LogFeedEntry[] = [
    {
        id: 'log-1',
        authorName: '이민준',
        createdAtLabel: '2026. 12. 03 18:20',
        body: '릴리스 노트 초안을 문서 편집기에 올렸습니다. 검토 의견은 댓글로 남겨 주세요.',
    },
]

export const LogFeedDemo: FC = () => {
    const nextIdRef = useRef(INITIAL_ENTRIES.length + OLDER_ENTRIES.length + 1)
    const [entries, setEntries] = useState(INITIAL_ENTRIES)
    const [hasMore, setHasMore] = useState(true)
    const [isLoadingMore, setIsLoadingMore] = useState(false)

    const handleCreateEntry = (body: string) => {
        const created: LogFeedEntry = { id: `log-${nextIdRef.current}`, authorName: AUTHOR_NAME, createdAtLabel: '방금 전', body }
        nextIdRef.current += 1
        setEntries((prev) => [created, ...prev])
        toast.success('작업 로그를 기록했습니다.')
    }

    const handleDeleteEntry = (id: string) => {
        setEntries((prev) => prev.filter((entry) => entry.id !== id))
        toast.info('작업 로그를 삭제했습니다.')
    }

    const handleLoadMore = () => {
        if (isLoadingMore) {
            return
        }
        setIsLoadingMore(true)
        setTimeout(() => {
            setEntries((prev) => [...prev, ...OLDER_ENTRIES])
            setHasMore(false)
            setIsLoadingMore(false)
        }, LOAD_MORE_DELAY_MS)
    }

    return (
        <div className='grid gap-4 lg:grid-cols-2'>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>작성 · 삭제 · 첨부 이미지 · 더 불러오기</p>
                <LogFeed
                    entries={entries}
                    canWrite
                    canDelete
                    hasMore={hasMore}
                    isLoadingMore={isLoadingMore}
                    onCreateEntry={handleCreateEntry}
                    onDeleteEntry={handleDeleteEntry}
                    onLoadMore={handleLoadMore}
                />
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>읽기 전용 · 빈 상태</p>
                <LogFeed entries={[]} className='flex-1' />
            </section>
        </div>
    )
}
