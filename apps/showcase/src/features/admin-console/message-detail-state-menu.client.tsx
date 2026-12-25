'use client'

import type { FC } from 'react'
import { AdminViewStateMenu } from '@features/admin-console/admin-view-state-menu.client'
import { useMessageStore } from '@features/admin-console/message-store-context.client'

const DETAIL_VIEW_STATES = ['ready', 'loading', 'error'] as const

export const MessageDetailStateMenu: FC = () => {
    const { detailViewState, setDetailViewState } = useMessageStore()

    return <AdminViewStateMenu states={DETAIL_VIEW_STATES} value={detailViewState} onValueChange={setDetailViewState} triggerLabel='본문 상태 점검' />
}
