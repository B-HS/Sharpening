'use client'

import type { FC } from 'react'
import { useMembersStore } from '@features/admin-console/members-store-context.client'
import { Paginator } from '@shared/ui/paginator'

const LINK_CLASS =
    '[&_a:focus-visible]:border-border [&_a:focus-visible]:ring-1 [&_a:focus-visible]:ring-ring [&_a:focus-visible]:ring-inset [&_a[aria-disabled=true]]:opacity-100 [&_a[aria-disabled=true]>*]:opacity-40'

export const MembersPagination: FC = () => {
    const { viewState, matchedCount, page, totalPages, setPage } = useMembersStore()

    if (viewState !== 'ready' || matchedCount === 0) {
        return null
    }

    return (
        <Paginator variant='flush' hasEdgeButtons={false} currentPage={page} totalPages={totalPages} onPageChange={setPage} className={LINK_CLASS} />
    )
}
