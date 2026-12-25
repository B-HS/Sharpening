'use client'

import type { FC } from 'react'
import { ADMIN_PANE_TITLE_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { useDocumentEditor } from '@features/admin-console/document-editor-context.client'
import { BreadcrumbPage } from '@shared/ui/breadcrumb'

export const DocumentEditorTitle: FC = () => {
    const { savedDocument, viewState } = useDocumentEditor()

    return (
        <h1 className='flex min-w-0'>
            <BreadcrumbPage className={ADMIN_PANE_TITLE_CLASS}>{viewState === 'ready' ? savedDocument.title : '문서 편집'}</BreadcrumbPage>
        </h1>
    )
}
