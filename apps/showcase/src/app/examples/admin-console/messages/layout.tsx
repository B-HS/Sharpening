import type { ReactNode } from 'react'
import { MessageWorkspace } from '@widgets/admin-console/message-workspace'

const AdminMessagesLayout = ({ children }: { children: ReactNode }) => <MessageWorkspace>{children}</MessageWorkspace>

export default AdminMessagesLayout
