'use client'

import type { FC } from 'react'
import { ADMIN_PANE_COUNT_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { useMembersStore } from '@features/admin-console/members-store-context.client'

export const MembersCount: FC = () => {
    const { members, viewState } = useMembersStore()

    if (viewState === 'loading' || viewState === 'error') {
        return null
    }

    return <span className={ADMIN_PANE_COUNT_CLASS}>{members.length}</span>
}
