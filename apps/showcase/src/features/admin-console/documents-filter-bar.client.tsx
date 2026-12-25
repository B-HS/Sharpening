'use client'

import type { FC } from 'react'
import { ADMIN_HEAD_BAR_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { ADMIN_DOCUMENT_KIND_LABEL, ADMIN_DOCUMENT_KINDS } from '@entities/admin-console/admin-console.constant'
import { AdminFilterSelect } from '@features/admin-console/admin-filter-select.client'
import { AdminFilterToggle } from '@features/admin-console/admin-filter-toggle.client'
import { AdminSearchCell } from '@features/admin-console/admin-search-cell.client'
import { AdminViewStateMenu } from '@features/admin-console/admin-view-state-menu.client'
import { useDocumentsFilter } from '@features/admin-console/documents-filter-context.client'
import { DropdownMenuItem } from '@shared/ui/dropdown-menu'

const KIND_OPTIONS = [
    { value: 'all', label: '전체 종류' },
    ...ADMIN_DOCUMENT_KINDS.map((kind) => ({ value: kind, label: ADMIN_DOCUMENT_KIND_LABEL[kind] })),
] as const

const VISIBILITY_OPTIONS = [
    { value: 'all', label: '전체' },
    { value: 'published', label: '공개' },
    { value: 'draft', label: '비공개' },
] as const

const VIEW_STATES = ['ready', 'loading', 'error', 'empty'] as const

export const DocumentsFilterBar: FC = () => {
    const { query, kind, visibility, viewState, setQuery, setKind, setVisibility, setViewState, resetFilters } = useDocumentsFilter()

    return (
        <div role='group' aria-label='문서 필터' className={ADMIN_HEAD_BAR_CLASS}>
            <div className='flex min-w-0 flex-1 items-stretch'>
                <AdminSearchCell label='제목 또는 주소 검색' placeholder='제목 · 주소' value={query} onValueChange={setQuery} />
                <AdminFilterSelect label='종류' options={KIND_OPTIONS} value={kind} onValueChange={setKind} isCompactBelowSm={query !== ''} />
                <AdminFilterToggle label='공개 상태' options={VISIBILITY_OPTIONS} value={visibility} onValueChange={setVisibility} />
            </div>
            <AdminViewStateMenu
                states={VIEW_STATES}
                value={viewState}
                onValueChange={setViewState}
                hasTriggerText
                trailingItems={
                    <DropdownMenuItem disabled={query === '' && kind === 'all' && visibility === 'all'} onSelect={resetFilters}>
                        필터 초기화
                    </DropdownMenuItem>
                }
            />
        </div>
    )
}
