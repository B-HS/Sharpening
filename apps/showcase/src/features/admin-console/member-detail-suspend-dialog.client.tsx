'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useState, type FC } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { ADMIN_SUSPEND_PERIOD_LABEL, ADMIN_SUSPEND_PERIODS } from '@entities/admin-console/admin-console.constant'
import { adminMemberSuspendSchema, type AdminMemberSuspendValues } from '@entities/admin-console/admin-console.schema'
import type { AdminMemberSuspension } from '@entities/admin-console/admin-console.type'
import { useMemberDetail } from '@features/admin-console/member-detail-context.client'
import { Button } from '@shared/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@shared/ui/dialog'
import { Field, FieldError, FieldLabel } from '@shared/ui/field'
import { RadioGroup, RadioGroupItem } from '@shared/ui/radio-group'
import { Textarea } from '@shared/ui/textarea'
import { VirtualScroll } from '@shared/ui/virtual-scroll'

const getSuspendNote = (suspension: AdminMemberSuspension | null, isLastOwner: boolean) => {
    if (suspension) {
        return ADMIN_SUSPEND_PERIOD_LABEL[suspension.period]
    }

    return isLastOwner ? '마지막 활성 소유자' : '로그인과 API 요청 차단'
}

export const MemberDetailSuspendDialog: FC = () => {
    const [isOpen, setIsOpen] = useState(false)

    const { member, isLastOwner, suspend, resume } = useMemberDetail()
    const form = useForm<AdminMemberSuspendValues>({
        resolver: zodResolver(adminMemberSuspendSchema),
        defaultValues: { reason: '', period: '7d' },
    })

    const { suspension } = member
    const { errors } = form.formState

    const handleOpenChange = (nextIsOpen: boolean) => {
        setIsOpen(nextIsOpen)

        if (nextIsOpen) {
            form.reset()
        }
    }

    const handleValidSuspend = (values: AdminMemberSuspendValues) => {
        suspend(values)
        setIsOpen(false)
    }

    return (
        <>
            <div className='flex min-w-0 flex-1 items-center gap-2 px-3'>
                <h3 className='shrink-0 font-medium text-foreground'>{suspension ? '이용 정지 중' : '이용 정지'}</h3>
                <p className='min-w-0 truncate text-2xs leading-normal text-muted-foreground tabular-nums'>
                    {getSuspendNote(suspension, isLastOwner)}
                </p>
            </div>
            <div className='flex w-20 border-s border-border'>
                <Button
                    type='button'
                    variant='ghost'
                    size='bar'
                    disabled={isLastOwner}
                    aria-haspopup={suspension ? undefined : 'dialog'}
                    onClick={() => (suspension ? resume() : handleOpenChange(true))}
                    className='w-full'>
                    {suspension ? '정지 해제' : '정지'}
                </Button>
            </div>
            <Dialog open={isOpen} onOpenChange={handleOpenChange}>
                <DialogContent>
                    <form onSubmit={form.handleSubmit(handleValidSuspend)} noValidate className='flex min-h-0 flex-col'>
                        <DialogHeader>
                            <DialogTitle>{member.name} 이용 정지</DialogTitle>
                            <DialogDescription className='tabular-nums'>
                                로그인과 API 요청이 막힙니다.
                                {member.sessions.length > 0 && ` 활성 세션 ${member.sessions.length}개도 종료됩니다.`}
                            </DialogDescription>
                        </DialogHeader>
                        <VirtualScroll className='isolate flex min-h-0 flex-col' viewportClassName='min-h-0'>
                            <div className='flex flex-col gap-4 p-4'>
                                <Field>
                                    <FieldLabel htmlFor='member-suspend-reason' data-invalid={Boolean(errors.reason)}>
                                        사유
                                    </FieldLabel>
                                    <Textarea
                                        id='member-suspend-reason'
                                        aria-invalid={Boolean(errors.reason)}
                                        aria-describedby={errors.reason && 'member-suspend-reason-error'}
                                        {...form.register('reason')}
                                    />
                                    <FieldError id='member-suspend-reason-error' errors={[errors.reason]} className='tabular-nums' />
                                </Field>
                                <Controller
                                    control={form.control}
                                    name='period'
                                    render={({ field }) => (
                                        <Field>
                                            <FieldLabel id='member-suspend-period-label' asChild>
                                                <span>기한</span>
                                            </FieldLabel>
                                            <RadioGroup
                                                ref={field.ref}
                                                value={field.value}
                                                onValueChange={field.onChange}
                                                onBlur={field.onBlur}
                                                aria-labelledby='member-suspend-period-label'
                                                className='grid-cols-1 sm:grid-cols-3'>
                                                {ADMIN_SUSPEND_PERIODS.map((period) => (
                                                    <label
                                                        key={period}
                                                        className='flex h-9 items-center gap-2 border border-border px-2.5 text-xs whitespace-nowrap tabular-nums transition-colors hover:bg-muted/60 has-data-[state=checked]:bg-muted/60'>
                                                        <RadioGroupItem value={period} />
                                                        {ADMIN_SUSPEND_PERIOD_LABEL[period]}
                                                    </label>
                                                ))}
                                            </RadioGroup>
                                            <FieldError errors={[errors.period]} />
                                        </Field>
                                    )}
                                />
                            </div>
                        </VirtualScroll>
                        <DialogFooter>
                            <Button type='button' variant='ghost' size='sm' onClick={() => setIsOpen(false)}>
                                취소
                            </Button>
                            <Button type='submit' variant='destructive' size='sm'>
                                이용 정지
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    )
}
