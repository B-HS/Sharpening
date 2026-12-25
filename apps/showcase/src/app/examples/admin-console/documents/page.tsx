import type { Metadata } from 'next'
import { DocumentsScreen } from '@widgets/admin-console/documents-screen'

export const metadata: Metadata = {
    title: '07 문서',
}

const AdminDocumentsPage = () => <DocumentsScreen />

export default AdminDocumentsPage
