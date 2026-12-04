import type { Metadata } from 'next'
import { TechBlog } from '@widgets/tech-blog/tech-blog'

export const metadata: Metadata = {
    title: '06 기술 블로그',
}

const TechBlogPage = () => <TechBlog />

export default TechBlogPage
