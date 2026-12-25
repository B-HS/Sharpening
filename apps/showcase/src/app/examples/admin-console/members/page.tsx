import type { Metadata } from 'next'
import { MembersScreen } from '@widgets/admin-console/members-screen'

export const metadata: Metadata = {
    title: '07 회원',
}

const AdminMembersPage = () => <MembersScreen />

export default AdminMembersPage
