'use client'

import type { FC } from 'react'
import { useDocumentEditor } from '@features/admin-console/document-editor-context.client'
import { DocumentForm } from '@features/admin-console/document-form.client'
import { DocumentJsonEditor } from '@features/admin-console/document-json-editor.client'
import { DocumentPreview } from '@features/admin-console/document-preview.client'

export const DocumentEditorBody: FC = () => {
    const { view } = useDocumentEditor()

    return (
        <>
            <div hidden={view !== 'form'} className='flex min-w-0 flex-1 flex-col'>
                <DocumentForm />
            </div>
            {view === 'json' && <DocumentJsonEditor />}
            {view === 'preview' && <DocumentPreview />}
        </>
    )
}
