import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { COMPONENT_DOCS } from '@entities/component-doc/component-doc.generated'
import { ComponentDocPage } from '@widgets/component-doc/component-doc-page'

type ComponentDocRouteProps = {
    params: Promise<{ slug: string }>
}

const INLINE_CODE_DELIMITER = '`'

const findComponentDoc = (slug: string) => COMPONENT_DOCS.find((doc) => doc.slug === slug)

export const dynamicParams = false

export const generateStaticParams = () => COMPONENT_DOCS.map(({ slug }) => ({ slug }))

export const generateMetadata = async ({ params }: ComponentDocRouteProps) => {
    const { slug } = await params
    const doc = findComponentDoc(slug)

    if (!doc) {
        return {} satisfies Metadata
    }

    return {
        title: doc.name,
        description:
            doc.content?.summary.replaceAll(INLINE_CODE_DELIMITER, '') ??
            `${doc.name} 컴포넌트의 설치와 import, props, data-slot, 버전 히스토리 (${doc.category.title})`,
    } satisfies Metadata
}

const ComponentDocRoute = async ({ params }: ComponentDocRouteProps) => {
    const { slug } = await params
    const doc = findComponentDoc(slug)

    if (!doc) {
        notFound()
    }

    return <ComponentDocPage doc={doc} />
}

export default ComponentDocRoute
