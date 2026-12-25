'use client'

import { createContext, use } from 'react'
import type { Control } from 'react-hook-form'
import type { AdminDocumentValues } from '@entities/admin-console/admin-console.schema'
import type { AdminDocument, AdminViewState } from '@entities/admin-console/admin-console.type'
import type { DocumentJsonIssue } from '@features/admin-console/document-json'

export type DocumentEditorView = 'form' | 'json' | 'preview'

export type DocumentEditorViewState = Exclude<AdminViewState, 'empty' | 'forbidden'>

type DocumentEditorValue = {
    savedDocument: AdminDocument
    control: Control<AdminDocumentValues>
    values: AdminDocumentValues
    changedLabels: readonly string[]
    hasUnsavedChanges: boolean
    isSaving: boolean
    hasSaveFailed: boolean
    shouldFailNextSave: boolean
    viewState: DocumentEditorViewState
    view: DocumentEditorView
    jsonText: string
    jsonIssue: DocumentJsonIssue | null
    isJsonDetached: boolean
    setViewState: (viewState: DocumentEditorViewState) => void
    setShouldFailNextSave: (shouldFail: boolean) => void
    setView: (view: DocumentEditorView) => void
    openBody: () => void
    setJsonText: (text: string) => void
    restoreJsonText: () => void
    save: () => void
    revert: () => void
}

export const DocumentEditorContext = createContext<DocumentEditorValue | null>(null)

export const useDocumentEditor = () => {
    const editor = use(DocumentEditorContext)

    if (editor === null) {
        throw new Error('useDocumentEditor 는 DocumentEditorProvider 안에서만 쓸 수 있습니다.')
    }

    return editor
}
