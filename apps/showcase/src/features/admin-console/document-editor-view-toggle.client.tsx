'use client'

import type { FC } from 'react'
import { useDocumentEditor } from '@features/admin-console/document-editor-context.client'
import { ToggleGroup, ToggleGroupItem } from '@shared/ui/toggle-group'

const VIEW_OPTIONS = [
    { value: 'form', label: '폼' },
    { value: 'json', label: 'JSON' },
    { value: 'preview', label: '미리보기' },
] as const

export const DocumentEditorViewToggle: FC = () => {
    const { view, viewState, isJsonDetached, setView } = useDocumentEditor()

    const handleViewChange = (nextValue: string) => {
        const nextOption = VIEW_OPTIONS.find(({ value }) => value === nextValue)

        if (nextOption) {
            setView(nextOption.value)
        }
    }

    return (
        <ToggleGroup type='single' variant='flush' value={view} onValueChange={handleViewChange} aria-label='보기 방식'>
            {VIEW_OPTIONS.map(({ value, label }) => (
                <ToggleGroupItem
                    key={value}
                    value={value}
                    disabled={viewState !== 'ready' || (isJsonDetached && value !== 'json')}
                    className='min-w-11 px-3 whitespace-nowrap disabled:opacity-100 disabled:*:opacity-40'>
                    <span>{label}</span>
                </ToggleGroupItem>
            ))}
        </ToggleGroup>
    )
}
