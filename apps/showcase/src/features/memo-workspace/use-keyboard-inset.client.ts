'use client'

import { useSyncExternalStore } from 'react'

const subscribe = (onStoreChange: () => void) => {
    const viewport = window.visualViewport

    viewport?.addEventListener('resize', onStoreChange)
    viewport?.addEventListener('scroll', onStoreChange)

    return () => {
        viewport?.removeEventListener('resize', onStoreChange)
        viewport?.removeEventListener('scroll', onStoreChange)
    }
}

const readInset = () => {
    const viewport = window.visualViewport

    return viewport && viewport.scale === 1 ? Math.max(0, Math.round(window.innerHeight - viewport.height - viewport.offsetTop)) : 0
}

export const useKeyboardInset = () => useSyncExternalStore(subscribe, readInset, () => 0)
