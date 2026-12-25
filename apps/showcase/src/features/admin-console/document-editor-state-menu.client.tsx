'use client'

import type { FC } from 'react'
import { AdminViewStateMenu } from '@features/admin-console/admin-view-state-menu.client'
import { useDocumentEditor } from '@features/admin-console/document-editor-context.client'
import { DropdownMenuCheckboxItem } from '@shared/ui/dropdown-menu'

const VIEW_STATES = ['ready', 'loading', 'error'] as const

export const DocumentEditorStateMenu: FC = () => {
    const { viewState, shouldFailNextSave, setViewState, setShouldFailNextSave } = useDocumentEditor()

    return (
        <AdminViewStateMenu
            states={VIEW_STATES}
            value={viewState}
            onValueChange={setViewState}
            trailingItems={
                <DropdownMenuCheckboxItem checked={shouldFailNextSave} onCheckedChange={setShouldFailNextSave}>
                    다음 저장 실패
                </DropdownMenuCheckboxItem>
            }
        />
    )
}
