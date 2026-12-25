'use client'

import type { FC } from 'react'
import { useMembersStore, type MembersStoreValue } from '@features/admin-console/members-store-context.client'

const getStatusText = ({ viewState, members, matchedCount, page, totalPages }: MembersStoreValue) => {
    if (viewState === 'loading') {
        return '불러오는 중'
    }

    if (viewState === 'error') {
        return '불러오지 못함'
    }

    return members.length === 0 ? '회원 없음' : `${members.length}명 중 ${matchedCount}명 · ${page}/${totalPages}쪽`
}

export const MembersStatus: FC = () => {
    const store = useMembersStore()

    return <span role='status'>{getStatusText(store)}</span>
}
