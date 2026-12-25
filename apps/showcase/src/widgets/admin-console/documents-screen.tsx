import type { FC } from 'react'
import { ADMIN_PANE_TITLE_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { ADMIN_DOCUMENTS } from '@entities/admin-console/admin-document.constant'
import { DocumentsContent } from '@features/admin-console/documents-content.client'
import { DocumentsCount } from '@features/admin-console/documents-count.client'
import { DocumentsFilterBar } from '@features/admin-console/documents-filter-bar.client'
import { DocumentsFilterProvider } from '@features/admin-console/documents-filter-provider.client'
import { DocumentsStatus } from '@features/admin-console/documents-status.client'
import { AdminBottomBar } from '@widgets/admin-console/admin-bottom-bar'
import { AdminPane } from '@widgets/admin-console/admin-pane'

const DOCUMENT_LIST_ITEMS = ADMIN_DOCUMENTS.map(({ id, title, slug, kind, isPublished, updatedAt, sizeBytes, sizeLabel, history }) => ({
    id,
    title,
    slug,
    kind,
    isPublished,
    updatedAt,
    sizeBytes,
    sizeLabel,
    history,
}))

export const DocumentsScreen: FC = () => (
    <DocumentsFilterProvider documents={DOCUMENT_LIST_ITEMS}>
        <AdminPane
            label='문서 목록'
            title={
                <>
                    <h1 className={ADMIN_PANE_TITLE_CLASS}>문서</h1>
                    <DocumentsCount />
                </>
            }
            toolbar={<DocumentsFilterBar />}
            bottomBar={<AdminBottomBar status={<DocumentsStatus />} />}>
            <DocumentsContent />
        </AdminPane>
    </DocumentsFilterProvider>
)
