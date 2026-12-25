'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState, type FC, type ReactNode } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { ADMIN_OPERATOR } from '@entities/admin-console/admin-console.constant'
import type { AdminDocumentValues } from '@entities/admin-console/admin-console.schema'
import type { AdminDocument } from '@entities/admin-console/admin-console.type'
import { formatAdminDateTime, toSizeLabel } from '@entities/admin-console/admin-format'
import { DocumentEditorContext, type DocumentEditorView, type DocumentEditorViewState } from '@features/admin-console/document-editor-context.client'
import { documentEditorSchema, removeEditorLineMarks } from '@features/admin-console/document-editor.schema'
import { readDocumentJson, stringifyDocumentValues } from '@features/admin-console/document-json'
import { readDocumentDraft, saveDocument, useSavedDocuments, writeDocumentDraft } from '@features/admin-console/document-store.client'

const SAVE_DELAY_MS = 700

const DOCUMENT_FIELDS = ['title', 'slug', 'kind', 'isPublished', 'body', 'tags'] as const

const DOCUMENT_FIELD_LABEL = {
    title: '제목',
    slug: '주소',
    kind: '종류',
    isPublished: '공개',
    body: '본문',
    tags: '태그',
} as const satisfies Record<keyof AdminDocumentValues, string>

const toDocumentValues = ({ title, slug, kind, isPublished, body, tags }: AdminDocument): AdminDocumentValues => ({
    title,
    slug,
    kind,
    isPublished,
    body,
    tags: [...tags],
})

const normalizeValues = (values: AdminDocumentValues): AdminDocumentValues => ({
    ...values,
    title: values.title.trim(),
    slug: values.slug.trim(),
    body: removeEditorLineMarks(values.body),
})

const getChangedLabels = (saved: AdminDocumentValues, current: AdminDocumentValues) =>
    DOCUMENT_FIELDS.filter((field) => JSON.stringify(saved[field]) !== JSON.stringify(current[field])).map((field) => DOCUMENT_FIELD_LABEL[field])

type DocumentEditorProviderProps = {
    document: AdminDocument
    children: ReactNode
}

export const DocumentEditorProvider: FC<DocumentEditorProviderProps> = ({ document, children }) => {
    const savedDocument = useSavedDocuments()[document.id] ?? document
    const savedValues = toDocumentValues(savedDocument)

    const [initialDraft] = useState(() => readDocumentDraft(document.id))
    const [viewState, setViewState] = useState<DocumentEditorViewState>('ready')
    const [view, setView] = useState<DocumentEditorView>(initialDraft?.view ?? 'form')
    const [jsonText, setJsonText] = useState(initialDraft?.jsonText ?? '')
    const [isSaving, setIsSaving] = useState(false)
    const [hasSaveFailed, setHasSaveFailed] = useState(false)
    const [shouldFailNextSave, setShouldFailNextSave] = useState(false)

    const { control, getValues, handleSubmit, reset, setFocus, trigger } = useForm<AdminDocumentValues>({
        resolver: zodResolver(documentEditorSchema),
        defaultValues: initialDraft?.values ?? savedValues,
        mode: 'onTouched',
    })

    const [title, slug, kind, isPublished, body, tags] = useWatch({ control, name: DOCUMENT_FIELDS })
    const values = normalizeValues({ title, slug, kind, isPublished, body, tags })
    const changedLabels = getChangedLabels(savedValues, values)

    const json = view === 'json' ? readDocumentJson(jsonText) : null
    const isJsonDetached = json !== null && json.values === null
    const hasUnsavedChanges = changedLabels.length > 0 || isJsonDetached

    const handleViewChange = (nextView: DocumentEditorView) => {
        if (nextView === 'json') {
            setJsonText(stringifyDocumentValues(values))
        }

        if (view === 'json') {
            void trigger()
        }

        setView(nextView)
    }

    const handleBodyOpen = () => {
        handleViewChange('form')
        setFocus('body')
    }

    const handleJsonTextChange = (nextText: string) => {
        const { values: nextValues } = readDocumentJson(nextText)

        setJsonText(nextText)

        if (nextValues) {
            reset(nextValues, { keepDefaultValues: true })
        }
    }

    const handleRevert = () => {
        reset(savedValues)
        setJsonText(stringifyDocumentValues(savedValues))
        setHasSaveFailed(false)
    }

    const handleValidSubmit = async (submittedValues: AdminDocumentValues) => {
        const nextValues = normalizeValues(submittedValues)
        const summary = `${getChangedLabels(savedValues, nextValues).join(', ')} 수정`

        setIsSaving(true)
        setHasSaveFailed(false)
        await new Promise((resolve) => setTimeout(resolve, SAVE_DELAY_MS))

        if (shouldFailNextSave) {
            setShouldFailNextSave(false)
            setHasSaveFailed(true)
            setIsSaving(false)
            return
        }

        const updatedAt = formatAdminDateTime(new Date())
        const sizeBytes = new TextEncoder().encode(nextValues.body).length

        saveDocument({
            ...savedDocument,
            ...nextValues,
            updatedAt,
            sizeBytes,
            sizeLabel: toSizeLabel(sizeBytes),
            history: [
                { id: `${savedDocument.id}-chg-${savedDocument.history.length + 1}`, occurredAt: updatedAt, actor: ADMIN_OPERATOR.name, summary },
                ...savedDocument.history,
            ],
        })
        setIsSaving(false)
    }

    useEffect(() => {
        writeDocumentDraft(document.id, hasUnsavedChanges ? { values: getValues(), view, jsonText } : null)
    })

    return (
        <DocumentEditorContext
            value={{
                savedDocument,
                control,
                values,
                changedLabels,
                hasUnsavedChanges,
                isSaving,
                hasSaveFailed,
                shouldFailNextSave,
                viewState,
                view,
                jsonText,
                jsonIssue: json?.issue ?? null,
                isJsonDetached,
                setViewState,
                setShouldFailNextSave,
                setView: handleViewChange,
                openBody: handleBodyOpen,
                setJsonText: handleJsonTextChange,
                restoreJsonText: () => setJsonText(stringifyDocumentValues(values)),
                save: () => void handleSubmit(handleValidSubmit, () => setView('form'))(),
                revert: handleRevert,
            }}>
            {children}
        </DocumentEditorContext>
    )
}
