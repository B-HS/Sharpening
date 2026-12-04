'use client'

import { useState, type FC } from 'react'
import { toast } from 'sonner'
import { ArticleFilter, type ArticleTagOption } from '@shared/ui/article-filter'
import { Button } from '@shared/ui/button'
import { Empty } from '@shared/ui/empty'

const CATEGORIES = [
    { id: 'release', label: '릴리스 노트', count: 3 },
    { id: 'engineering', label: '엔지니어링', count: 3 },
    { id: 'security-notice', label: '보안 공지', count: 0 },
    { id: 'guide', label: '운영 가이드', count: 2 },
    { id: 'retrospective', label: '회고', count: 1 },
] as const

const INITIAL_TAGS: readonly ArticleTagOption[] = [
    { id: 'deploy', label: '배포' },
    { id: 'cache', label: '캐시' },
    { id: 'editor', label: '편집기' },
    { id: 'billing', label: '결제' },
    { id: 'security', label: '보안' },
]

const ARTICLES = [
    { id: 'a-01', categoryId: 'release', title: '릴리스 2.8 · 운영 배포 2인 승인', tags: ['deploy', 'security'], updatedAt: '2026-12-03' },
    { id: 'a-02', categoryId: 'engineering', title: '미리보기 빌드 캐시를 리전별로 분리하기', tags: ['cache', 'deploy'], updatedAt: '2026-11-28' },
    { id: 'a-03', categoryId: 'release', title: '릴리스 2.7.4 · 편집기 한국어 입력 개선', tags: ['editor'], updatedAt: '2026-11-21' },
    { id: 'a-04', categoryId: 'guide', title: '워크스페이스 권한 정책 설정 가이드', tags: ['security'], updatedAt: '2026-11-18' },
    { id: 'a-05', categoryId: 'engineering', title: '로그 검색 정규식 필터의 색인 구조', tags: ['cache'], updatedAt: '2026-11-14' },
    { id: 'a-06', categoryId: 'retrospective', title: '결제 시스템 이전 회고', tags: ['billing'], updatedAt: '2026-11-10' },
    { id: 'a-07', categoryId: 'guide', title: '롤백 절차와 환경 변수 스냅샷', tags: ['deploy'], updatedAt: '2026-11-07' },
    { id: 'a-08', categoryId: 'release', title: '릴리스 2.7.0 · 리전별 오류율 대시보드', tags: [], updatedAt: '2026-10-31' },
    { id: 'a-09', categoryId: 'engineering', title: '편집기 실행 취소 히스토리 설계', tags: ['editor'], updatedAt: '2026-10-24' },
] as const

export const ArticleFilterDemo: FC = () => {
    const [tags, setTags] = useState(INITIAL_TAGS)
    const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null)
    const [selectedTagIds, setSelectedTagIds] = useState<string[]>([])
    const [keyword, setKeyword] = useState('')
    const [appliedKeyword, setAppliedKeyword] = useState('')

    const normalizedKeyword = appliedKeyword.toLowerCase()
    const filteredArticles = ARTICLES.filter((article) => {
        const isCategoryMatch = selectedCategoryId === null || article.categoryId === selectedCategoryId
        const isTagMatch = selectedTagIds.every((tagId) => article.tags.some((articleTag) => articleTag === tagId))
        const isKeywordMatch = normalizedKeyword === '' || article.title.toLowerCase().includes(normalizedKeyword)

        return isCategoryMatch && isTagMatch && isKeywordMatch
    })

    const handleCreateTag = (label: string) => {
        const nextTag = { id: label.toLowerCase().replace(/\s+/g, '-'), label }
        setTags((previous) => [...previous, nextTag])
        setSelectedTagIds((previous) => [...previous, nextTag.id])
        toast.success(`#${label} 태그를 추가했습니다.`)
    }

    const handleReset = () => {
        setSelectedCategoryId(null)
        setSelectedTagIds([])
        setKeyword('')
        setAppliedKeyword('')
    }

    return (
        <div className='flex max-w-5xl min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>카테고리 · 0건 카테고리 · 태그 콤보박스 · 태그 생성 · 검색 제출 · 빈 상태</p>
            <section aria-label='기술 문서 목록' className='flex flex-col border border-border bg-card'>
                <ArticleFilter
                    categories={CATEGORIES}
                    selectedCategoryId={selectedCategoryId}
                    onCategoryChange={setSelectedCategoryId}
                    tags={tags}
                    selectedTagIds={selectedTagIds}
                    onTagsChange={setSelectedTagIds}
                    onCreateTag={handleCreateTag}
                    keyword={keyword}
                    onKeywordChange={setKeyword}
                    onSearch={setAppliedKeyword}
                    tagFilterLabel='기술 태그'
                />
                {filteredArticles.length === 0 ? (
                    <Empty
                        title='조건에 맞는 문서가 없습니다'
                        description='카테고리 · 태그 · 검색어를 초기화하면 전체 문서가 표시됩니다.'
                        action={
                            <Button type='button' variant='outline' size='sm' onClick={handleReset}>
                                필터 초기화
                            </Button>
                        }
                    />
                ) : (
                    <ul>
                        {filteredArticles.map((article) => (
                            <li
                                key={article.id}
                                className='flex items-center justify-between gap-3 border-b border-border px-3 py-2.5 last:border-b-0'>
                                <span className='min-w-0 truncate text-xs text-foreground'>{article.title}</span>
                                <time dateTime={article.updatedAt} className='shrink-0 font-mono text-2xs text-muted-foreground tabular-nums'>
                                    {article.updatedAt}
                                </time>
                            </li>
                        ))}
                    </ul>
                )}
                <div className='flex h-8 items-center border-t border-border px-3 text-2xs text-muted-foreground tabular-nums'>
                    <span>
                        결과{' '}
                        <span className={filteredArticles.length === 0 ? 'text-muted-foreground' : 'text-foreground'}>{filteredArticles.length}</span>{' '}
                        / {ARTICLES.length}건
                    </span>
                </div>
            </section>
        </div>
    )
}
