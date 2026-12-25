import type { Metadata } from 'next'
import { OverviewScreen } from '@widgets/admin-console/overview-screen'

export const metadata: Metadata = {
    title: '07 운영 개요',
}

const AdminOverviewPage = () => <OverviewScreen />

export default AdminOverviewPage
