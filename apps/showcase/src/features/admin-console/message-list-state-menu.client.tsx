'use client'

import type { FC } from 'react'
import { AdminViewStateMenu } from '@features/admin-console/admin-view-state-menu.client'
import { useMessageStore } from '@features/admin-console/message-store-context.client'

const LIST_VIEW_STATES = ['ready', 'loading', 'error', 'empty'] as const

export const MessageListStateMenu: FC = () => {
    const { viewState, setViewState } = useMessageStore()

    return <AdminViewStateMenu states={LIST_VIEW_STATES} value={viewState} onValueChange={setViewState} />
}
