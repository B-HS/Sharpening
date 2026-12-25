'use client'

import type { FC } from 'react'
import { AdminLeaveGuard } from '@features/admin-console/admin-leave-guard.client'
import { useDocumentEditor } from '@features/admin-console/document-editor-context.client'

export const DocumentLeaveGuard: FC = () => {
    const { hasUnsavedChanges, isSaving, revert } = useDocumentEditor()

    return <AdminLeaveGuard hasUnsavedChanges={hasUnsavedChanges} isSaving={isSaving} onDiscard={revert} />
}
