'use client'

import { useState, type FC, type ReactNode } from 'react'
import { ADMIN_MEMBER_ROLES, ADMIN_MEMBER_STATUSES } from '@entities/admin-console/admin-console.constant'
import type { AdminMember } from '@entities/admin-console/admin-console.type'
import { resetMembersFilters, updateMembersListState, useMembersListState } from '@features/admin-console/members-list-state.client'
import { useCurrentMembers } from '@features/admin-console/members-current.client'
import { MembersStoreContext, type MembersSortKey, type MembersStoreValue } from '@features/admin-console/members-store-context.client'

const PAGE_SIZE = 15

const COMPARE_BY_SORT_KEY: Record<MembersSortKey, (left: AdminMember, right: AdminMember) => number> = {
    name: (left, right) => left.name.localeCompare(right.name, 'ko'),
    email: (left, right) => left.email.localeCompare(right.email),
    role: (left, right) => ADMIN_MEMBER_ROLES.indexOf(left.role) - ADMIN_MEMBER_ROLES.indexOf(right.role),
    status: (left, right) => ADMIN_MEMBER_STATUSES.indexOf(left.status) - ADMIN_MEMBER_STATUSES.indexOf(right.status),
    joinedOn: (left, right) => left.joinedOn.localeCompare(right.joinedOn),
    lastSeenAt: (left, right) => (left.lastSeenAt ?? '').localeCompare(right.lastSeenAt ?? ''),
    storageUsedGb: (left, right) => left.storageUsedGb - right.storageUsedGb,
    monthlyRequests: (left, right) => left.monthlyRequests - right.monthlyRequests,
}

type MembersStoreProviderProps = {
    children: ReactNode
}

export const MembersStoreProvider: FC<MembersStoreProviderProps> = ({ children }) => {
    const [viewState, setViewState] = useState<MembersStoreValue['viewState']>('ready')

    const members = useCurrentMembers()
    const { query, role, status, sort, page } = useMembersListState()

    const loadedMembers = viewState === 'empty' ? [] : members
    const keyword = query.trim().toLowerCase()
    const matchedMembers = loadedMembers.filter((member) => {
        const isKeywordMatch = member.name.toLowerCase().includes(keyword) || member.email.toLowerCase().includes(keyword)
        const isRoleMatch = role === 'all' || member.role === role
        const isStatusMatch = status === 'all' || member.status === status

        return isKeywordMatch && isRoleMatch && isStatusMatch
    })
    const sortDirection = sort?.direction === 'descending' ? -1 : 1
    const sortedMembers = sort ? matchedMembers.toSorted((left, right) => COMPARE_BY_SORT_KEY[sort.key](left, right) * sortDirection) : matchedMembers
    const totalPages = Math.max(1, Math.ceil(sortedMembers.length / PAGE_SIZE))
    const currentPage = Math.min(page, totalPages)

    const store: MembersStoreValue = {
        members: loadedMembers,
        matchedCount: matchedMembers.length,
        pagedMembers: sortedMembers.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
        page: currentPage,
        totalPages,
        query,
        role,
        status,
        sort,
        viewState,
        setQuery: (next) => updateMembersListState({ query: next, page: 1 }),
        setRole: (next) => updateMembersListState({ role: next, page: 1 }),
        setStatus: (next) => updateMembersListState({ status: next, page: 1 }),
        setPage: (next) => updateMembersListState({ page: next }),
        setViewState,
        toggleSort: (key) =>
            updateMembersListState({
                sort: { key, direction: sort?.key === key && sort.direction === 'ascending' ? 'descending' : 'ascending' },
                page: 1,
            }),
        resetFilters: resetMembersFilters,
    }

    return <MembersStoreContext value={store}>{children}</MembersStoreContext>
}
