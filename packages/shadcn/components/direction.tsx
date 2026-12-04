'use client'

import type { FC, ReactNode } from 'react'
import { Direction as RadixDirection } from 'radix-ui'

export type DirectionProviderProps = {
    dir: 'ltr' | 'rtl'
    children: ReactNode
}

export const DirectionProvider: FC<DirectionProviderProps> = ({ dir, children }) => (
    <RadixDirection.Provider dir={dir}>
        <div dir={dir} data-slot='direction'>
            {children}
        </div>
    </RadixDirection.Provider>
)
