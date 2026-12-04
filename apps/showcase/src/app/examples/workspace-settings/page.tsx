import type { Metadata } from 'next'
import { WorkspaceSettings } from '@widgets/workspace-settings/workspace-settings'

export const metadata: Metadata = {
    title: '03 워크스페이스 설정',
}

const WorkspaceSettingsPage = () => <WorkspaceSettings />

export default WorkspaceSettingsPage
