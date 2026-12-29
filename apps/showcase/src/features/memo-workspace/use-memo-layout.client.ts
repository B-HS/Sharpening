'use client'

import { useSyncExternalStore } from 'react'
import { MEMO_LAYOUT, resolveMemoLayout, type MemoLayoutId } from '@entities/memo/memo-layout'

const SERVER_LAYOUT_ID: MemoLayoutId = 'wide'

const subscribe = (onStoreChange: () => void) => {
    window.addEventListener('resize', onStoreChange, { passive: true })

    return () => window.removeEventListener('resize', onStoreChange)
}

export const useMemoLayout = (hasPanel: boolean) => {
    const layoutId = useSyncExternalStore(
        subscribe,
        () => resolveMemoLayout(window.innerWidth, hasPanel),
        () => SERVER_LAYOUT_ID,
    )

    return MEMO_LAYOUT[layoutId]
}
