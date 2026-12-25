'use client'

import type { FC } from 'react'
import { useDocumentsFilter, type DocumentsFilterValue } from '@features/admin-console/documents-filter-context.client'

const getStatusText = ({ viewState, loadedDocuments, visibleDocuments }: DocumentsFilterValue) => {
    if (viewState === 'loading') {
        return '불러오는 중'
    }

    if (viewState === 'error') {
        return '불러오지 못함'
    }

    if (loadedDocuments.length === 0) {
        return '문서 없음'
    }

    const publishedCount = visibleDocuments.filter(({ isPublished }) => isPublished).length

    return `${loadedDocuments.length}건 중 ${visibleDocuments.length}건 · 공개 ${publishedCount} · 비공개 ${visibleDocuments.length - publishedCount}`
}

export const DocumentsStatus: FC = () => {
    const filter = useDocumentsFilter()

    return <span role='status'>{getStatusText(filter)}</span>
}
