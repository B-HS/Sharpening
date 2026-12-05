'use client'

import { useState, type FC } from 'react'
import { toast } from 'sonner'
import type { BlogPostRecord } from '@entities/blog/blog.type'
import { ArticleFilter, type ArticleCategoryOption, type ArticleTagOption } from '@shared/ui/article-filter'
import { Button } from '@shared/ui/button'
import { Empty } from '@shared/ui/empty'
import { Paginator } from '@shared/ui/paginator'
import { PostCard } from '@shared/ui/post-card'

const POSTS_PER_PAGE = 4

type BlogArchiveExplorerProps = {
    categories: readonly ArticleCategoryOption[]
    initialTags: readonly ArticleTagOption[]
    posts: readonly BlogPostRecord[]
}

export const BlogArchiveExplorer: FC<BlogArchiveExplorerProps> = ({ categories, initialTags, posts }) => {
    const [tags, setTags] = useState<readonly ArticleTagOption[]>(initialTags)
    const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null)
    const [selectedTagIds, setSelectedTagIds] = useState<string[]>([])
    const [keyword, setKeyword] = useState('')
    const [currentPage, setCurrentPage] = useState(1)

    const normalizedKeyword = keyword.trim().toLowerCase()
    const filteredPosts = posts.filter((post) => {
        const isCategoryMatch = selectedCategoryId === null || post.categoryId === selectedCategoryId
        const isTagMatch = selectedTagIds.length === 0 || selectedTagIds.every((tagId) => post.tags.includes(tagId))
        const isKeywordMatch =
            !normalizedKeyword ||
            post.title.toLowerCase().includes(normalizedKeyword) ||
            post.excerpt.toLowerCase().includes(normalizedKeyword) ||
            post.tags.some((tag) => tag.toLowerCase().includes(normalizedKeyword))

        return isCategoryMatch && isTagMatch && isKeywordMatch
    })

    const totalPages = Math.max(1, Math.ceil(filteredPosts.length / POSTS_PER_PAGE))
    const safePage = Math.min(currentPage, totalPages)
    const pagedPosts = filteredPosts.slice((safePage - 1) * POSTS_PER_PAGE, safePage * POSTS_PER_PAGE)

    const handleCreateTag = (label: string) => {
        const slug = label.toLowerCase().replace(/\s+/g, '-')
        const nextTag: ArticleTagOption = { id: slug, label }
        setTags((prev) => [...prev, nextTag])
        setSelectedTagIds((prev) => [...prev, slug])
        toast.success(`#${label} 태그를 추가했습니다.`)
    }

    const handleReset = () => {
        setSelectedCategoryId(null)
        setSelectedTagIds([])
        setKeyword('')
        setCurrentPage(1)
    }

    return (
        <section aria-label='기술 아티클 아카이브' className='flex flex-col border-b border-border bg-card'>
            <ArticleFilter
                categories={categories}
                selectedCategoryId={selectedCategoryId}
                onCategoryChange={(next) => {
                    setSelectedCategoryId(next)
                    setCurrentPage(1)
                }}
                tags={tags}
                selectedTagIds={selectedTagIds}
                onTagsChange={(next) => {
                    setSelectedTagIds(next)
                    setCurrentPage(1)
                }}
                onCreateTag={handleCreateTag}
                keyword={keyword}
                onKeywordChange={(next) => {
                    setKeyword(next)
                    setCurrentPage(1)
                }}
                onSearch={() => setCurrentPage(1)}
            />

            {pagedPosts.length === 0 ? (
                <Empty
                    title='조건에 맞는 기술 문서가 없습니다'
                    description='선택한 카테고리·태그·검색어를 초기화하면 전체 아카이브가 표시됩니다.'
                    action={
                        <Button type='button' variant='outline' size='sm' onClick={handleReset}>
                            필터 초기화
                        </Button>
                    }
                />
            ) : (
                <div className='grid grid-cols-1 gap-px bg-border md:grid-cols-2 3xl:grid-cols-4'>
                    {pagedPosts.map((post) => (
                        <PostCard
                            key={post.id}
                            title={post.title}
                            href='#markdown-article'
                            category={post.categoryLabel}
                            updatedAt={post.updatedAt}
                            excerpt={post.excerpt}
                            readTimeLabel={post.readTimeLabel}
                            tags={post.tags}
                            isNotice={post.isNotice}
                            className='border-0'
                        />
                    ))}
                </div>
            )}

            <div className='flex min-h-9 flex-wrap items-stretch justify-between gap-2 border-t border-border bg-card pe-0 ps-4'>
                <span className='flex items-center py-1 font-mono text-2xs leading-none text-muted-foreground tabular-nums'>
                    총 {filteredPosts.length}편 · {safePage} / {totalPages} 페이지
                </span>
                <Paginator currentPage={safePage} totalPages={totalPages} variant='flush' onPageChange={setCurrentPage} className='ms-auto h-9' />
            </div>
        </section>
    )
}
