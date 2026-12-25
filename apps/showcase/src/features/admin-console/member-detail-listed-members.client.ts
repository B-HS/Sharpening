'use client'

import { ADMIN_MEMBER_ROLES, ADMIN_MEMBER_STATUSES } from '@entities/admin-console/admin-console.constant'
import type { AdminMember } from '@entities/admin-console/admin-console.type'
import { useCurrentMembers } from '@features/admin-console/members-current.client'
import { useMembersListState } from '@features/admin-console/members-list-state.client'
import type { MembersSortKey, MembersStoreValue } from '@features/admin-console/members-store-context.client'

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

export const listMembers = (
    members: readonly AdminMember[],
    { query, role, status, sort }: Pick<MembersStoreValue, 'query' | 'role' | 'status' | 'sort'>,
) => {
    const keyword = query.trim().toLowerCase()
    const matchedMembers = members.filter((member) => {
        const isKeywordMatch = member.name.toLowerCase().includes(keyword) || member.email.toLowerCase().includes(keyword)
        const isRoleMatch = role === 'all' || member.role === role
        const isStatusMatch = status === 'all' || member.status === status

        return isKeywordMatch && isRoleMatch && isStatusMatch
    })

    if (!sort) {
        return matchedMembers
    }

    const sortDirection = sort.direction === 'descending' ? -1 : 1

    return matchedMembers.toSorted((left, right) => COMPARE_BY_SORT_KEY[sort.key](left, right) * sortDirection)
}

export const useListedMembers = () => listMembers(useCurrentMembers(), useMembersListState())
