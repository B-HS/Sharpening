'use client'

import type { FC, ReactNode } from 'react'
import { AdminLoadError } from '@features/admin-console/admin-load-error.client'
import { useDocumentEditor } from '@features/admin-console/document-editor-context.client'
import { DocumentEditorSkeleton } from '@features/admin-console/document-editor-skeleton'
import { DocumentFormSkeleton } from '@features/admin-console/document-form-skeleton'
import { DocumentJsonSkeleton } from '@features/admin-console/document-json-skeleton'
import { DocumentPreviewSkeleton } from '@features/admin-console/document-preview-skeleton'

type DocumentEditorGateProps = {
    children: ReactNode
}

export const DocumentEditorGate: FC<DocumentEditorGateProps> = ({ children }) => {
    const { savedDocument, values, view, viewState, jsonText, setViewState } = useDocumentEditor()

    if (viewState === 'loading') {
        return (
            <DocumentEditorSkeleton historyCount={savedDocument.history.length}>
                {view === 'form' && <DocumentFormSkeleton body={values.body} tags={values.tags} />}
                {view === 'json' && <DocumentJsonSkeleton text={jsonText} />}
                {view === 'preview' && <DocumentPreviewSkeleton values={values} />}
            </DocumentEditorSkeleton>
        )
    }

    if (viewState === 'error') {
        return <AdminLoadError title='문서를 불러오지 못했습니다' onRetry={() => setViewState('ready')} className='flex-1' />
    }

    return children
}
