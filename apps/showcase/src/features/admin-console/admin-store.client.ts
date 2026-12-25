'use client'

import { useSyncExternalStore } from 'react'

export const createAdminStore = <State extends object>(initialState: State) => {
    const listeners = new Set<() => void>()
    let state = initialState

    const subscribe = (onStoreChange: () => void) => {
        listeners.add(onStoreChange)

        return () => {
            listeners.delete(onStoreChange)
        }
    }

    const getState = () => state
    const getInitialState = () => initialState

    const updateState = (patch: Partial<State>) => {
        state = { ...state, ...patch }
        listeners.forEach((notify) => notify())
    }

    const useStoreState = () => useSyncExternalStore(subscribe, getState, getInitialState)

    return { getState, updateState, useStoreState }
}
