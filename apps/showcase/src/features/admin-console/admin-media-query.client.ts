'use client'

import { useSyncExternalStore } from 'react'

export const useAdminMediaQuery = (query: string, isMatchedOnServer: boolean) => {
    const subscribe = (onStoreChange: () => void) => {
        const mediaQuery = window.matchMedia(query)

        mediaQuery.addEventListener('change', onStoreChange)

        return () => mediaQuery.removeEventListener('change', onStoreChange)
    }

    return useSyncExternalStore(
        subscribe,
        () => window.matchMedia(query).matches,
        () => isMatchedOnServer,
    )
}
