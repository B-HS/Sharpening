import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ADMIN_DOCUMENTS } from '@entities/admin-console/admin-document.constant'
import { DocumentEditorScreen } from '@widgets/admin-console/document-editor-screen'

type AdminDocumentEditorPageProps = {
    params: Promise<{ documentId: string }>
}

export const metadata: Metadata = {
    title: '07 문서 편집',
}

export const dynamicParams = false

export const generateStaticParams = () => ADMIN_DOCUMENTS.map(({ id }) => ({ documentId: id }))

const AdminDocumentEditorPage = async ({ params }: AdminDocumentEditorPageProps) => {
    const { documentId } = await params
    const document = ADMIN_DOCUMENTS.find(({ id }) => id === documentId)

    if (!document) {
        notFound()
    }

    return <DocumentEditorScreen document={document} />
}

export default AdminDocumentEditorPage
