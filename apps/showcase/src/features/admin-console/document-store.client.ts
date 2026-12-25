'use client'

import type { AdminDocumentValues } from '@entities/admin-console/admin-console.schema'
import type { AdminDocument } from '@entities/admin-console/admin-console.type'
import { createAdminStore } from '@features/admin-console/admin-store.client'
import type { DocumentEditorView } from '@features/admin-console/document-editor-context.client'

type SavedDocuments = {
    savedById: Readonly<Partial<Record<string, AdminDocument>>>
}

type DocumentDraft = {
    values: AdminDocumentValues
    view: DocumentEditorView
    jsonText: string
}

const savedDocuments = createAdminStore<SavedDocuments>({ savedById: {} })
const draftById = new Map<string, DocumentDraft>()

export const useSavedDocuments = () => savedDocuments.useStoreState().savedById

export const saveDocument = (document: AdminDocument) =>
    savedDocuments.updateState({ savedById: { ...savedDocuments.getState().savedById, [document.id]: document } })

export const readDocumentDraft = (documentId: string) => draftById.get(documentId)

export const writeDocumentDraft = (documentId: string, draft: DocumentDraft | null) => {
    if (draft) {
        draftById.set(documentId, draft)
        return
    }

    draftById.delete(documentId)
}
