'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { toast } from 'sonner'
import type { FC } from 'react'
import { workspaceGeneralSchema, type WorkspaceGeneralValues } from '@entities/workspace/workspace.schema'
import { Button } from '@shared/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel, FieldSet } from '@shared/ui/field'
import { Input } from '@shared/ui/input'
import { Label } from '@shared/ui/label'
import { NativeSelect } from '@shared/ui/native-select'
import { RadioGroup, RadioGroupItem } from '@shared/ui/radio-group'
import { Slider } from '@shared/ui/slider'

export const WorkspaceGeneralForm: FC = () => {
    const form = useForm<WorkspaceGeneralValues>({
        resolver: zodResolver(workspaceGeneralSchema),
        defaultValues: {
            workspaceName: 'Sharpening Core',
            billingCurrency: 'krw',
            planTier: 'pro',
            budgetCapManwon: 250,
        },
    })

    const handleValidSubmit = (values: WorkspaceGeneralValues) => {
        toast.success('기본 정보와 청구 상한을 저장했습니다.', {
            description: `${values.workspaceName} · ${values.billingCurrency.toUpperCase()} · 한도 ${values.budgetCapManwon}만원`,
        })
    }

    return (
        <form onSubmit={form.handleSubmit(handleValidSubmit)} noValidate className='flex w-full flex-col gap-4'>
            <FieldSet>
                <FieldGroup>
                    <Field>
                        <FieldLabel htmlFor='ws-name' data-invalid={Boolean(form.formState.errors.workspaceName)}>
                            워크스페이스 이름
                        </FieldLabel>
                        <Input id='ws-name' aria-invalid={Boolean(form.formState.errors.workspaceName)} {...form.register('workspaceName')} />
                        <FieldDescription>사이드바 헤더와 청구서에 표시되는 공식 이름입니다.</FieldDescription>
                        <FieldError errors={[form.formState.errors.workspaceName]} />
                    </Field>

                    <Field>
                        <Label htmlFor='ws-currency'>결제 통화 (Native Select)</Label>
                        <NativeSelect id='ws-currency' {...form.register('billingCurrency')}>
                            <option value='krw'>KRW (대한민국 원)</option>
                            <option value='usd'>USD (미국 달러)</option>
                            <option value='jpy'>JPY (일본 엔)</option>
                        </NativeSelect>
                    </Field>

                    <Controller
                        control={form.control}
                        name='planTier'
                        render={({ field }) => (
                            <Field>
                                <Label>요금제 티어</Label>
                                <RadioGroup value={field.value} onValueChange={field.onChange} className='grid-cols-1 sm:grid-cols-2'>
                                    <label className='flex items-center gap-2 border border-border p-2.5 text-xs transition-colors hover:bg-muted/40'>
                                        <RadioGroupItem value='starter' />
                                        <span className='tabular-nums'>Starter · 월 0원</span>
                                    </label>
                                    <label className='flex items-center gap-2 border border-border p-2.5 text-xs transition-colors hover:bg-muted/40'>
                                        <RadioGroupItem value='pro' />
                                        <span className='tabular-nums'>Pro · 월 49,000원</span>
                                    </label>
                                </RadioGroup>
                            </Field>
                        )}
                    />

                    <Controller
                        control={form.control}
                        name='budgetCapManwon'
                        render={({ field }) => (
                            <Field>
                                <div className='flex items-center justify-between'>
                                    <Label id='ws-budget-cap-label'>월간 사용량 상한</Label>
                                    <span className='font-mono text-xs font-medium tabular-nums'>{field.value}만원</span>
                                </div>
                                <Slider
                                    aria-labelledby='ws-budget-cap-label'
                                    value={[field.value]}
                                    onValueChange={(nextValues) => field.onChange(nextValues[0] ?? 50)}
                                    min={50}
                                    max={500}
                                    step={10}
                                />
                            </Field>
                        )}
                    />
                </FieldGroup>
            </FieldSet>

            <div className='flex flex-col gap-2 pt-1 sm:flex-row sm:items-center'>
                <Button type='submit' size='default'>
                    기본 설정 저장
                </Button>
                <Button type='button' variant='outline' size='default' onClick={() => form.reset()}>
                    되돌리기
                </Button>
            </div>
        </form>
    )
}
