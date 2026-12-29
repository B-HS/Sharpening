import type { Metadata } from 'next'
import { MemoWorkspace } from '@widgets/memo-workspace/memo-workspace'

export const metadata: Metadata = {
    title: '08 메모 작업 공간',
}

const MemoWorkspacePage = () => <MemoWorkspace />

export default MemoWorkspacePage
