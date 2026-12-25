'use client'

import type { FC } from 'react'
import { ADMIN_PANE_COUNT_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { useDocumentsFilter } from '@features/admin-console/documents-filter-context.client'

export const DocumentsCount: FC = () => {
    const { loadedDocuments, viewState } = useDocumentsFilter()

    if (viewState === 'loading' || viewState === 'error') {
        return null
    }

    return <span className={ADMIN_PANE_COUNT_CLASS}>{loadedDocuments.length}</span>
}
