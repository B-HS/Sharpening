'use client'

import { useRef, useState, type ChangeEvent, type FC, type SubmitEvent } from 'react'
import { X } from 'lucide-react'
import { flushSync } from 'react-dom'
import { useController } from 'react-hook-form'
import { ADMIN_DOCUMENT_TAG_MAX_COUNT, adminDocumentTagSchema } from '@entities/admin-console/admin-console.schema'
import { useDocumentEditor } from '@features/admin-console/document-editor-context.client'
import { Button } from '@shared/ui/button'
import { FieldError, FieldLabel } from '@shared/ui/field'
import { Input } from '@shared/ui/input'

export const DocumentTagsField: FC = () => {
    const inputRef = useRef<HTMLInputElement>(null)
    const listRef = useRef<HTMLUListElement>(null)

    const [draft, setDraft] = useState('')
    const [errorMessage, setErrorMessage] = useState<string | null>(null)

    const { control } = useDocumentEditor()
    const { field, fieldState } = useController({ control, name: 'tags' })
    const isFull = field.value.length >= ADMIN_DOCUMENT_TAG_MAX_COUNT
    const visibleError = errorMessage ?? fieldState.error?.message

    const updateTagsAndFocus = (nextTags: readonly string[], focusIndex: number) => {
        flushSync(() => field.onChange(nextTags))

        const nextTarget = listRef.current?.querySelectorAll('button')[focusIndex] ?? inputRef.current

        nextTarget?.focus()
    }

    const handleDelete = (deletedIndex: number) => {
        const nextTags = field.value.filter((_, index) => index !== deletedIndex)

        updateTagsAndFocus(nextTags, Math.min(deletedIndex, nextTags.length - 1))
    }

    const handleDraftChange = (event: ChangeEvent<HTMLInputElement>) => {
        setDraft(event.target.value)
        setErrorMessage(null)
    }

    const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault()

        const result = adminDocumentTagSchema.safeParse(draft)

        if (!result.success) {
            setErrorMessage(result.error.issues[0]?.message ?? null)
            return
        }

        if (field.value.includes(result.data)) {
            setErrorMessage('이미 있는 태그입니다.')
            return
        }

        const nextTags = [...field.value, result.data]

        setDraft('')

        if (nextTags.length >= ADMIN_DOCUMENT_TAG_MAX_COUNT) {
            updateTagsAndFocus(nextTags, nextTags.length - 1)
            return
        }

        field.onChange(nextTags)
    }

    return (
        <div className='flex flex-col gap-2 @xl:flex-row @xl:items-start @xl:gap-3'>
            <form onSubmit={handleSubmit} noValidate className='flex flex-col gap-1.5 @xl:w-64 @xl:shrink-0'>
                <FieldLabel htmlFor='document-tag' className='sr-only'>
                    새 태그
                </FieldLabel>
                <div className='flex gap-2'>
                    <Input
                        ref={inputRef}
                        id='document-tag'
                        value={draft}
                        onChange={handleDraftChange}
                        disabled={isFull}
                        placeholder={isFull ? `태그는 ${ADMIN_DOCUMENT_TAG_MAX_COUNT}개까지` : '새 태그'}
                        aria-invalid={visibleError !== undefined}
                        aria-describedby={visibleError ? 'document-tag-error' : undefined}
                        className='tabular-nums'
                    />
                    <Button type='submit' variant='outline' disabled={isFull}>
                        추가
                    </Button>
                </div>
                <FieldError id='document-tag-error' className='leading-4 tabular-nums'>
                    {visibleError}
                </FieldError>
            </form>
            {field.value.length > 0 && (
                <ul ref={listRef} aria-label='태그' className='flex min-w-0 flex-wrap gap-2'>
                    {field.value.map((tag, index) => (
                        <li key={tag}>
                            <Button variant='outline' aria-label={`${tag} 태그 삭제`} onClick={() => handleDelete(index)} className='gap-1.5 px-2.5'>
                                {tag}
                                <X className='size-3 text-muted-foreground' />
                            </Button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}
