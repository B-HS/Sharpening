import type { ArticleCategoryOption, ArticleTagOption } from '@shared/ui/article-filter'
import type { CommentEntry } from '@shared/ui/comment-thread'
import type { LogFeedEntry } from '@shared/ui/log-feed'

export type BlogPostRecord = {
    id: string
    title: string
    categoryId: string
    categoryLabel: string
    updatedAt: string
    readTimeLabel: string
    excerpt: string
    tags: readonly string[]
    isNotice?: boolean
}

export type BlogSeriesCard = {
    id: string
    index: string
    title: string
    topic: string
    postCount: number
    updatedAt: string
}

export type BlogBootstrapData = {
    categories: readonly ArticleCategoryOption[]
    tags: readonly ArticleTagOption[]
    posts: readonly BlogPostRecord[]
    series: readonly BlogSeriesCard[]
    initialComments: readonly CommentEntry[]
    initialLogs: readonly LogFeedEntry[]
}
