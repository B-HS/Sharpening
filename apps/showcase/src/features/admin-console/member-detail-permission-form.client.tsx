'use client'

import type { FC } from 'react'
import { Controller, useFormContext, useFormState, useWatch } from 'react-hook-form'
import { ADMIN_MEMBER_ROLE_DESCRIPTION, ADMIN_MEMBER_ROLE_LABEL, ADMIN_MEMBER_ROLES } from '@entities/admin-console/admin-console.constant'
import {
    ADMIN_MEMBER_MEMO_MAX_LENGTH,
    ADMIN_STORAGE_LIMIT_MAX_GB,
    type AdminMemberPermissionValues,
} from '@entities/admin-console/admin-console.schema'
import { useMemberDetail } from '@features/admin-console/member-detail-context.client'
import { Field, FieldDescription, FieldError, FieldLabel } from '@shared/ui/field'
import { Input } from '@shared/ui/input'
import { InputGroup, InputGroupAddon } from '@shared/ui/input-group'
import { RadioGroup, RadioGroupItem } from '@shared/ui/radio-group'
import { Textarea } from '@shared/ui/textarea'

export const MemberDetailPermissionForm: FC = () => {
    const { member, savePermission } = useMemberDetail()
    const { control, register } = useFormContext<AdminMemberPermissionValues>()
    const { errors } = useFormState({ control })
    const memo = useWatch({ control, name: 'memo' })

    return (
        <form
            noValidate
            aria-labelledby='member-permission-heading'
            onSubmit={(event) => {
                event.preventDefault()
                savePermission()
            }}
            className='grid gap-4 p-3 xl:min-h-56 xl:grid-cols-2'>
            <div className='flex min-w-0 flex-col justify-between gap-4 xl:gap-2'>
                <Controller
                    control={control}
                    name='role'
                    render={({ field }) => (
                        <Field>
                            <FieldLabel id='member-role-label' data-invalid={Boolean(errors.role)} asChild>
                                <span>역할</span>
                            </FieldLabel>
                            <RadioGroup
                                ref={field.ref}
                                value={field.value}
                                onValueChange={field.onChange}
                                onBlur={field.onBlur}
                                aria-labelledby='member-role-label'
                                aria-invalid={Boolean(errors.role)}
                                aria-describedby={errors.role && 'member-role-error'}
                                className='grid-cols-1 sm:grid-cols-2'>
                                {ADMIN_MEMBER_ROLES.map((role) => (
                                    <label
                                        key={role}
                                        className='flex h-9 min-w-0 items-center gap-2 border border-border px-2.5 text-xs transition-colors hover:bg-muted/60 has-data-[state=checked]:bg-muted/60'>
                                        <RadioGroupItem value={role} />
                                        <span className='shrink-0 font-medium text-foreground'>{ADMIN_MEMBER_ROLE_LABEL[role]}</span>
                                        <span className='min-w-0 truncate text-2xs leading-normal text-muted-foreground'>
                                            {ADMIN_MEMBER_ROLE_DESCRIPTION[role]}
                                        </span>
                                    </label>
                                ))}
                            </RadioGroup>
                            <FieldError id='member-role-error' errors={[errors.role]} className='leading-4' />
                        </Field>
                    )}
                />
                <Field>
                    <FieldLabel htmlFor='member-storage-limit' data-invalid={Boolean(errors.storageLimitGb)}>
                        저장 용량 한도
                    </FieldLabel>
                    <InputGroup>
                        <Input
                            id='member-storage-limit'
                            type='number'
                            inputMode='numeric'
                            min={1}
                            max={ADMIN_STORAGE_LIMIT_MAX_GB}
                            aria-invalid={Boolean(errors.storageLimitGb)}
                            aria-describedby='member-storage-limit-hint'
                            className='font-mono tabular-nums'
                            {...register('storageLimitGb', { valueAsNumber: true })}
                        />
                        <InputGroupAddon>GB</InputGroupAddon>
                    </InputGroup>
                    <div id='member-storage-limit-hint' className='leading-4'>
                        {errors.storageLimitGb ? (
                            <FieldError errors={[errors.storageLimitGb]} className='leading-4 tabular-nums' />
                        ) : (
                            <FieldDescription className='leading-4 tabular-nums'>
                                {member.storageUsedGb}GB 사용 중 · 최대 {ADMIN_STORAGE_LIMIT_MAX_GB}GB
                            </FieldDescription>
                        )}
                    </div>
                </Field>
            </div>
            <Field className='min-w-0'>
                <div className='flex items-center justify-between gap-2'>
                    <FieldLabel htmlFor='member-memo' data-invalid={Boolean(errors.memo)}>
                        메모
                    </FieldLabel>
                    <span className='font-mono text-2xs leading-none text-muted-foreground tabular-nums'>
                        {memo.length} / {ADMIN_MEMBER_MEMO_MAX_LENGTH}
                    </span>
                </div>
                <Textarea
                    id='member-memo'
                    aria-invalid={Boolean(errors.memo)}
                    aria-describedby={errors.memo && 'member-memo-error'}
                    className='flex-1 resize-none'
                    {...register('memo')}
                />
                <FieldError id='member-memo-error' errors={[errors.memo]} className='tabular-nums' />
            </Field>
        </form>
    )
}
