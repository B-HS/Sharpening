'use client'

import type { FC } from 'react'
import { ADMIN_HEAD_BAR_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import {
    ADMIN_MEMBER_ROLE_LABEL,
    ADMIN_MEMBER_ROLES,
    ADMIN_MEMBER_STATUS_LABEL,
    ADMIN_MEMBER_STATUSES,
} from '@entities/admin-console/admin-console.constant'
import { AdminFilterSelect } from '@features/admin-console/admin-filter-select.client'
import { AdminFilterToggle } from '@features/admin-console/admin-filter-toggle.client'
import { AdminSearchCell } from '@features/admin-console/admin-search-cell.client'
import { AdminViewStateMenu } from '@features/admin-console/admin-view-state-menu.client'
import { useMembersStore } from '@features/admin-console/members-store-context.client'
import { DropdownMenuItem } from '@shared/ui/dropdown-menu'

const ROLE_OPTIONS = [
    { value: 'all', label: '전체 역할' },
    ...ADMIN_MEMBER_ROLES.map((role) => ({ value: role, label: ADMIN_MEMBER_ROLE_LABEL[role] })),
] as const

const STATUS_OPTIONS = [
    { value: 'all', label: '전체' },
    ...ADMIN_MEMBER_STATUSES.map((status) => ({ value: status, label: ADMIN_MEMBER_STATUS_LABEL[status] })),
] as const

const VIEW_STATES = ['ready', 'loading', 'error', 'empty'] as const

export const MembersFilterBar: FC = () => {
    const { query, role, status, viewState, setQuery, setRole, setStatus, setViewState, resetFilters } = useMembersStore()

    return (
        <div role='group' aria-label='회원 필터' className={ADMIN_HEAD_BAR_CLASS}>
            <div className='flex min-w-0 flex-1 items-stretch'>
                <AdminSearchCell label='이름 또는 이메일 검색' placeholder='이름 · 이메일' value={query} onValueChange={setQuery} />
                <AdminFilterSelect label='역할' options={ROLE_OPTIONS} value={role} onValueChange={setRole} isCompactBelowSm={query !== ''} />
                <AdminFilterToggle label='상태' options={STATUS_OPTIONS} value={status} onValueChange={setStatus} />
            </div>
            <AdminViewStateMenu
                states={VIEW_STATES}
                value={viewState}
                onValueChange={setViewState}
                hasTriggerText
                trailingItems={
                    <DropdownMenuItem disabled={query === '' && role === 'all' && status === 'all'} onSelect={resetFilters}>
                        필터 초기화
                    </DropdownMenuItem>
                }
            />
        </div>
    )
}
