'use client'

import type { ComponentProps, FC } from 'react'
import { useDocumentEditor } from '@features/admin-console/document-editor-context.client'
import { Marker } from '@shared/ui/marker'

type DocumentEditorStatusValue = Pick<ComponentProps<typeof Marker>, 'tone' | 'label'> & {
    time?: string
}

export const DocumentEditorStatus: FC = () => {
    const { savedDocument, changedLabels, isSaving, hasSaveFailed, jsonIssue, viewState } = useDocumentEditor()

    const getStatus = (): DocumentEditorStatusValue => {
        if (viewState === 'loading') {
            return { tone: 'neutral', label: '불러오는 중' }
        }

        if (viewState === 'error') {
            return { tone: 'destructive', label: '불러오지 못함' }
        }

        if (isSaving) {
            return { tone: 'neutral', label: '저장 중' }
        }

        if (jsonIssue) {
            return { tone: 'destructive', label: `JSON ${jsonIssue.line}번째 줄 오류` }
        }

        if (changedLabels.length > 0) {
            return hasSaveFailed
                ? { tone: 'destructive', label: `저장하지 못함 · 변경 ${changedLabels.length}개` }
                : { tone: 'warning', label: `저장하지 않은 변경 ${changedLabels.length}개` }
        }

        return { tone: 'success', label: '저장됨', time: savedDocument.updatedAt }
    }

    const { tone, label, time } = getStatus()

    return (
        <span role='status' className='inline-flex items-center gap-1.5 align-middle leading-none'>
            <Marker tone={tone} label={label} />
            {time && <span className='font-mono'>{time}</span>}
        </span>
    )
}
