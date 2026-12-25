'use client'

import type { FC } from 'react'
import { Controller } from 'react-hook-form'
import { ADMIN_DOCUMENT_KIND_LABEL, ADMIN_DOCUMENT_KINDS, ADMIN_DOCUMENT_SLUG_PREFIX } from '@entities/admin-console/admin-console.constant'
import { ADMIN_DOCUMENT_TAG_MAX_COUNT } from '@entities/admin-console/admin-console.schema'
import { DocumentBodyField } from '@features/admin-console/document-body-field.client'
import { useDocumentEditor } from '@features/admin-console/document-editor-context.client'
import { DocumentFormSection } from '@features/admin-console/document-form-section.client'
import { DocumentTagsField } from '@features/admin-console/document-tags-field.client'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@shared/ui/field'
import { Input } from '@shared/ui/input'
import { InputGroup, InputGroupAddon } from '@shared/ui/input-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@shared/ui/select'
import { Switch } from '@shared/ui/switch'

export const DocumentForm: FC = () => {
    const { control, values } = useDocumentEditor()

    return (
        <div className='flex flex-1 flex-col bg-card 4xl:grid 4xl:grid-cols-3 4xl:grid-rows-[auto_1fr]'>
            <DocumentFormSection title='기본 정보' className='border-b border-border'>
                <FieldGroup className='grid @xl:grid-cols-2'>
                    <Controller
                        control={control}
                        name='title'
                        render={({ field, fieldState }) => (
                            <Field className='@xl:col-span-2'>
                                <FieldLabel htmlFor='document-title' data-invalid={fieldState.invalid}>
                                    제목
                                </FieldLabel>
                                <Input
                                    id='document-title'
                                    aria-invalid={fieldState.invalid}
                                    aria-describedby={fieldState.error ? 'document-title-error' : undefined}
                                    {...field}
                                />
                                <FieldError id='document-title-error' errors={[fieldState.error]} className='leading-4 tabular-nums' />
                            </Field>
                        )}
                    />
                    <Controller
                        control={control}
                        name='slug'
                        render={({ field, fieldState }) => (
                            <Field className='min-w-0'>
                                <FieldLabel htmlFor='document-slug' data-invalid={fieldState.invalid}>
                                    주소
                                </FieldLabel>
                                <InputGroup>
                                    <InputGroupAddon id='document-slug-prefix'>{ADMIN_DOCUMENT_SLUG_PREFIX}</InputGroupAddon>
                                    <Input
                                        id='document-slug'
                                        aria-invalid={fieldState.invalid}
                                        aria-describedby={fieldState.error ? 'document-slug-prefix document-slug-error' : 'document-slug-prefix'}
                                        autoCapitalize='none'
                                        spellCheck={false}
                                        {...field}
                                    />
                                </InputGroup>
                                <FieldError id='document-slug-error' errors={[fieldState.error]} className='leading-4 tabular-nums' />
                            </Field>
                        )}
                    />
                    <Controller
                        control={control}
                        name='kind'
                        render={({ field }) => (
                            <Field className='min-w-0'>
                                <FieldLabel htmlFor='document-kind'>종류</FieldLabel>
                                <Select value={field.value} onValueChange={field.onChange}>
                                    <SelectTrigger id='document-kind' ref={field.ref} onBlur={field.onBlur}>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {ADMIN_DOCUMENT_KINDS.map((kind) => (
                                            <SelectItem key={kind} value={kind}>
                                                {ADMIN_DOCUMENT_KIND_LABEL[kind]}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </Field>
                        )}
                    />
                    <Controller
                        control={control}
                        name='isPublished'
                        render={({ field }) => (
                            <Field className='flex-row items-start gap-3 @xl:col-span-2'>
                                <Switch
                                    id='document-published'
                                    ref={field.ref}
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                    onBlur={field.onBlur}
                                    aria-describedby='document-published-description'
                                />
                                <div className='flex min-w-0 flex-col gap-1'>
                                    <FieldLabel htmlFor='document-published' className='h-5'>
                                        공개
                                    </FieldLabel>
                                    <FieldDescription id='document-published-description' className='leading-4'>
                                        켜면 주소를 아는 누구나 읽을 수 있고, 끄면 관리자만 봅니다.
                                    </FieldDescription>
                                </div>
                            </Field>
                        )}
                    />
                </FieldGroup>
            </DocumentFormSection>

            <DocumentFormSection
                title='본문'
                note='Markdown'
                className='flex-1 border-b border-border 4xl:col-span-2 4xl:col-start-2 4xl:row-span-2 4xl:row-start-1 4xl:border-s 4xl:border-b-0'>
                <DocumentBodyField />
            </DocumentFormSection>

            <DocumentFormSection
                title='분류'
                note={`태그 ${values.tags.length}/${ADMIN_DOCUMENT_TAG_MAX_COUNT}`}
                className='4xl:col-start-1 4xl:row-start-2'>
                <DocumentTagsField />
            </DocumentFormSection>
        </div>
    )
}
