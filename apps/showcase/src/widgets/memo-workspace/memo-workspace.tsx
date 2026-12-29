import type { FC } from 'react'
import { MemoShell } from '@features/memo-workspace/memo-shell.client'
import { MemoStoreProvider } from '@features/memo-workspace/memo-store-provider.client'

export const MemoWorkspace: FC = () => (
    <MemoStoreProvider>
        <MemoShell />
    </MemoStoreProvider>
)
