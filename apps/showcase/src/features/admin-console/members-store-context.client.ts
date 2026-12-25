'use client'

import { createContext, use } from 'react'
import type { AdminMember, AdminMemberRole, AdminMemberStatus, AdminViewState } from '@entities/admin-console/admin-console.type'

export type MembersViewState = Exclude<AdminViewState, 'forbidden'>

export type MembersSortKey = Extract<
    keyof AdminMember,
    'name' | 'email' | 'role' | 'status' | 'joinedOn' | 'lastSeenAt' | 'storageUsedGb' | 'monthlyRequests'
>

export type MembersSort = {
    key: MembersSortKey
    direction: 'ascending' | 'descending'
}

export type MembersStoreValue = {
    members: readonly AdminMember[]
    matchedCount: number
    pagedMembers: readonly AdminMember[]
    page: number
    totalPages: number
    query: string
    role: AdminMemberRole | 'all'
    status: AdminMemberStatus | 'all'
    sort: MembersSort | null
    viewState: MembersViewState
    setQuery: (query: string) => void
    setRole: (role: AdminMemberRole | 'all') => void
    setStatus: (status: AdminMemberStatus | 'all') => void
    setPage: (page: number) => void
    setViewState: (viewState: MembersViewState) => void
    toggleSort: (key: MembersSortKey) => void
    resetFilters: () => void
}

export const MembersStoreContext = createContext<MembersStoreValue | null>(null)

export const useMembersStore = () => {
    const store = use(MembersStoreContext)

    if (store === null) {
        throw new Error('useMembersStore 는 MembersStoreProvider 안에서만 쓸 수 있습니다.')
    }

    return store
}
