'use client'

import type { FC, KeyboardEvent } from 'react'
import { Controller } from 'react-hook-form'
import { useAdminMediaQuery } from '@features/admin-console/admin-media-query.client'
import { useDocumentEditor } from '@features/admin-console/document-editor-context.client'
import { Editor } from '@shared/ui/editor'
import { Field, FieldError } from '@shared/ui/field'

const WIDE_VIEWPORT_QUERY = '(min-width: 160rem)'
const EDITABLE_SELECTOR = '[role=textbox]'

const keepBoldShortcutInEditor = (event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'b') {
        event.stopPropagation()
    }
}

const keepTabForFocusMove = (event: KeyboardEvent) => {
    if (event.key === 'Tab') {
        event.stopPropagation()
    }
}

export const DocumentBodyField: FC = () => {
    const { control } = useDocumentEditor()
    const isWideViewport = useAdminMediaQuery(WIDE_VIEWPORT_QUERY, false)
    const defaultViewMode = isWideViewport ? 'split' : 'write'

    return (
        <Controller
            control={control}
            name='body'
            render={({ field, fieldState }) => (
                <Field
                    ref={(element) => field.ref(element && { focus: () => element.querySelector<HTMLElement>(EDITABLE_SELECTOR)?.focus() })}
                    aria-label='본문'
                    aria-describedby={fieldState.error ? 'document-body-error' : undefined}
                    onKeyDownCapture={keepTabForFocusMove}
                    onKeyDown={keepBoldShortcutInEditor}
                    onBlur={field.onBlur}
                    className='min-w-0 flex-1'>
                    <Editor
                        key={defaultViewMode}
                        value={field.value}
                        onChange={field.onChange}
                        defaultViewMode={defaultViewMode}
                        placeholder='본문을 입력하세요'
                        className='min-w-0 flex-1'
                        minHeightClassName='min-h-64'
                    />
                    <FieldError id='document-body-error' errors={[fieldState.error]} className='leading-4 tabular-nums' />
                </Field>
            )}
        />
    )
}
