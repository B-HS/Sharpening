'use client'

import { useState, type FC, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '@shared/ui/button'
import { Checkbox } from '@shared/ui/checkbox'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@shared/ui/field'
import { Input } from '@shared/ui/input'
import { Textarea } from '@shared/ui/textarea'

const DEFAULT_WORKSPACE_NAME = 'Sharpening Core'

const DEFAULT_SLUG = 'sharpening_core'

const NAME_MIN_LENGTH = 2

const SLUG_PATTERN = /^[a-z0-9-]+$/

const NOTIFICATION_OPTIONS = [
    { id: 'deploy-failed', label: '배포 실패', isDefaultChecked: true },
    { id: 'deploy-succeeded', label: '프로덕션 배포 완료', isDefaultChecked: true },
    { id: 'usage-weekly', label: '주간 사용량 리포트', isDefaultChecked: false },
] as const

type WorkspaceFormErrors = {
    workspaceName?: { message: string }
    slug?: { message: string }
}

const readText = (formData: FormData, name: string) => {
    const value = formData.get(name)
    return typeof value === 'string' ? value.trim() : ''
}

export const FieldDemo: FC = () => {
    const [errors, setErrors] = useState<WorkspaceFormErrors>({})

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const formData = new FormData(event.currentTarget)
        const workspaceName = readText(formData, 'workspace-name')
        const slug = readText(formData, 'slug')
        const nextErrors: WorkspaceFormErrors = {
            workspaceName: workspaceName.length < NAME_MIN_LENGTH ? { message: `이름은 ${NAME_MIN_LENGTH}자 이상이어야 합니다.` } : undefined,
            slug: SLUG_PATTERN.test(slug) ? undefined : { message: '영문 소문자, 숫자, 하이픈(-)만 쓸 수 있습니다.' },
        }
        setErrors(nextErrors)

        if (nextErrors.workspaceName || nextErrors.slug) {
            return
        }

        toast.success('워크스페이스 설정을 저장했습니다.', {
            description: `${workspaceName} · 알림 ${formData.getAll('notifications').length}개`,
        })
    }

    return (
        <form onSubmit={handleSubmit} onReset={() => setErrors({})} noValidate className='flex max-w-4xl flex-col gap-5'>
            <div className='grid gap-6 lg:grid-cols-2'>
                <FieldSet className='min-w-0'>
                    <FieldLegend>워크스페이스 정보</FieldLegend>
                    <FieldGroup>
                        <Field>
                            <FieldLabel htmlFor='field-demo-name' data-invalid={Boolean(errors.workspaceName)}>
                                워크스페이스 이름
                            </FieldLabel>
                            <Input
                                id='field-demo-name'
                                name='workspace-name'
                                defaultValue={DEFAULT_WORKSPACE_NAME}
                                autoComplete='off'
                                aria-invalid={Boolean(errors.workspaceName)}
                            />
                            <FieldDescription>사이드바 헤더와 청구서에 표시됩니다.</FieldDescription>
                            <FieldError errors={[errors.workspaceName]} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor='field-demo-slug' data-invalid={Boolean(errors.slug)}>
                                주소 슬러그
                            </FieldLabel>
                            <Input
                                id='field-demo-slug'
                                name='slug'
                                defaultValue={DEFAULT_SLUG}
                                autoComplete='off'
                                className='font-mono'
                                aria-invalid={Boolean(errors.slug)}
                            />
                            <FieldError errors={[errors.slug]} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor='field-demo-description'>설명</FieldLabel>
                            <Textarea
                                id='field-demo-description'
                                name='description'
                                placeholder='팀원에게 보여 줄 워크스페이스 소개를 적어 주세요.'
                            />
                        </Field>
                    </FieldGroup>
                </FieldSet>
                <FieldSet className='min-w-0'>
                    <FieldLegend>배포 알림</FieldLegend>
                    <FieldDescription>선택한 이벤트가 생기면 워크스페이스 관리자에게 메일을 보냅니다.</FieldDescription>
                    <FieldGroup className='gap-3'>
                        {NOTIFICATION_OPTIONS.map((option) => (
                            <Field key={option.id} className='flex-row items-center gap-2'>
                                <Checkbox
                                    id={`field-demo-${option.id}`}
                                    name='notifications'
                                    value={option.id}
                                    defaultChecked={option.isDefaultChecked}
                                />
                                <FieldLabel htmlFor={`field-demo-${option.id}`}>{option.label}</FieldLabel>
                            </Field>
                        ))}
                    </FieldGroup>
                </FieldSet>
            </div>
            <div className='flex flex-col gap-2 sm:flex-row sm:items-center'>
                <Button type='submit'>설정 저장</Button>
                <Button type='reset' variant='outline'>
                    되돌리기
                </Button>
            </div>
        </form>
    )
}
