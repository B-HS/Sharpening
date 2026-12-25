import type { ReactNode } from 'react'
import { AdminShell } from '@features/admin-console/admin-shell.client'

const AdminConsoleLayout = ({ children }: { children: ReactNode }) => <AdminShell>{children}</AdminShell>

export default AdminConsoleLayout
