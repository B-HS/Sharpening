'use client'

import { createAdminStore } from '@features/admin-console/admin-store.client'
import type { DocumentsFilterValue } from '@features/admin-console/documents-filter-context.client'

type DocumentsListState = Pick<DocumentsFilterValue, 'query' | 'kind' | 'visibility' | 'sort'>

const NO_FILTERS = { query: '', kind: 'all', visibility: 'all' } as const

export const { updateState: updateDocumentsListState, useStoreState: useDocumentsListState } = createAdminStore<DocumentsListState>({
    ...NO_FILTERS,
    sort: null,
})

export const resetDocumentsFilters = () => updateDocumentsListState(NO_FILTERS)
