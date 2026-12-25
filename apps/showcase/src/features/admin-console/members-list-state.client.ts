'use client'

import { createAdminStore } from '@features/admin-console/admin-store.client'
import type { MembersStoreValue } from '@features/admin-console/members-store-context.client'

type MembersListState = Pick<MembersStoreValue, 'query' | 'role' | 'status' | 'sort' | 'page'>

const NO_FILTERS = { query: '', role: 'all', status: 'all', page: 1 } as const

export const { updateState: updateMembersListState, useStoreState: useMembersListState } = createAdminStore<MembersListState>({
    ...NO_FILTERS,
    sort: null,
})

export const resetMembersFilters = () => updateMembersListState(NO_FILTERS)
