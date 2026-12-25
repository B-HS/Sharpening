'use client'

import { createContext, use } from 'react'
import type { AdminDocument, AdminDocumentKind, AdminViewState } from '@entities/admin-console/admin-console.type'

export type DocumentListItem = Pick<
    AdminDocument,
    'id' | 'title' | 'slug' | 'kind' | 'isPublished' | 'updatedAt' | 'sizeBytes' | 'sizeLabel' | 'history'
>

export type DocumentsSortKey = 'title' | 'slug' | 'kind' | 'isPublished' | 'updatedAt' | 'sizeBytes'

export type DocumentsSort = {
    key: DocumentsSortKey
    direction: 'ascending' | 'descending'
}

export type DocumentsFilterValue = {
    loadedDocuments: readonly DocumentListItem[]
    visibleDocuments: readonly DocumentListItem[]
    query: string
    kind: 'all' | AdminDocumentKind
    visibility: 'all' | 'published' | 'draft'
    sort: DocumentsSort | null
    viewState: Exclude<AdminViewState, 'forbidden'>
    setQuery: (query: string) => void
    setKind: (kind: DocumentsFilterValue['kind']) => void
    setVisibility: (visibility: DocumentsFilterValue['visibility']) => void
    setViewState: (viewState: DocumentsFilterValue['viewState']) => void
    toggleSort: (key: DocumentsSortKey) => void
    resetFilters: () => void
}

export const DocumentsFilterContext = createContext<DocumentsFilterValue | null>(null)

export const useDocumentsFilter = () => {
    const filter = use(DocumentsFilterContext)

    if (filter === null) {
        throw new Error('useDocumentsFilter 는 DocumentsFilterProvider 안에서만 쓸 수 있습니다.')
    }

    return filter
}
