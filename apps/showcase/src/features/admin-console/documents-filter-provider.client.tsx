'use client'

import { useState, type FC, type ReactNode } from 'react'
import { ADMIN_DOCUMENT_KINDS } from '@entities/admin-console/admin-console.constant'
import { useSavedDocuments } from '@features/admin-console/document-store.client'
import {
    DocumentsFilterContext,
    type DocumentListItem,
    type DocumentsFilterValue,
    type DocumentsSortKey,
} from '@features/admin-console/documents-filter-context.client'
import { resetDocumentsFilters, updateDocumentsListState, useDocumentsListState } from '@features/admin-console/documents-list-state.client'

const COMPARE_BY_SORT_KEY: Record<DocumentsSortKey, (left: DocumentListItem, right: DocumentListItem) => number> = {
    title: (left, right) => left.title.localeCompare(right.title, 'ko'),
    slug: (left, right) => left.slug.localeCompare(right.slug),
    kind: (left, right) => ADMIN_DOCUMENT_KINDS.indexOf(left.kind) - ADMIN_DOCUMENT_KINDS.indexOf(right.kind),
    isPublished: (left, right) => Number(right.isPublished) - Number(left.isPublished),
    updatedAt: (left, right) => left.updatedAt.localeCompare(right.updatedAt),
    sizeBytes: (left, right) => left.sizeBytes - right.sizeBytes,
}

type DocumentsFilterProviderProps = {
    documents: readonly DocumentListItem[]
    children: ReactNode
}

export const DocumentsFilterProvider: FC<DocumentsFilterProviderProps> = ({ documents, children }) => {
    const [viewState, setViewState] = useState<DocumentsFilterValue['viewState']>('ready')

    const savedDocuments = useSavedDocuments()
    const { query, kind, visibility, sort } = useDocumentsListState()

    const loadedDocuments = viewState === 'empty' ? [] : documents.map((document) => savedDocuments[document.id] ?? document)
    const keyword = query.trim().toLowerCase()

    const matchedDocuments = loadedDocuments.filter((document) => {
        const isKeywordMatch = document.title.toLowerCase().includes(keyword) || document.slug.includes(keyword)
        const isKindMatch = kind === 'all' || document.kind === kind
        const isVisibilityMatch = visibility === 'all' || document.isPublished === (visibility === 'published')

        return isKeywordMatch && isKindMatch && isVisibilityMatch
    })

    const sortDirection = sort?.direction === 'descending' ? -1 : 1

    const filter: DocumentsFilterValue = {
        loadedDocuments,
        visibleDocuments: sort
            ? matchedDocuments.toSorted((left, right) => COMPARE_BY_SORT_KEY[sort.key](left, right) * sortDirection)
            : matchedDocuments,
        query,
        kind,
        visibility,
        sort,
        viewState,
        setQuery: (next) => updateDocumentsListState({ query: next }),
        setKind: (next) => updateDocumentsListState({ kind: next }),
        setVisibility: (next) => updateDocumentsListState({ visibility: next }),
        setViewState,
        toggleSort: (key) =>
            updateDocumentsListState({
                sort: { key, direction: sort?.key === key && sort.direction === 'ascending' ? 'descending' : 'ascending' },
            }),
        resetFilters: resetDocumentsFilters,
    }

    return <DocumentsFilterContext value={filter}>{children}</DocumentsFilterContext>
}
