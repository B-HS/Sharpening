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
