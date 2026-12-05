'use client'

import { useState, type FC } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { workspaceInviteSchema, type WorkspaceInviteValues } from '@entities/workspace/workspace.schema'
import { Button } from '@shared/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@shared/ui/dialog'
import { Field, FieldError, FieldLabel } from '@shared/ui/field'
import { Input } from '@shared/ui/input'
import { NativeSelect } from '@shared/ui/native-select'

type WorkspaceInviteDialogProps = {
    onInviteMember: (values: WorkspaceInviteValues) => void
}

export const WorkspaceInviteDialog: FC<WorkspaceInviteDialogProps> = ({ onInviteMember }) => {
    const [isOpen, setIsOpen] = useState(false)

    const form = useForm<WorkspaceInviteValues>({
        resolver: zodResolver(workspaceInviteSchema),
        defaultValues: {
            email: '',
            role: 'MEMBER',
        },
    })

    const handleInviteSubmit = (values: WorkspaceInviteValues) => {
        onInviteMember(values)
        form.reset()
        setIsOpen(false)
        toast.success('새 구성원 초대를 발송하고 목록에 반영했습니다.', { description: `${values.email} (${values.role})` })
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant='outline' size='bar' className='border-e-0 border-s border-border'>
                    멤버 초대
                </Button>
            </DialogTrigger>
            <DialogContent>
                <form onSubmit={form.handleSubmit(handleInviteSubmit)} noValidate>
                    <DialogHeader>
                        <DialogTitle>새 멤버 초대</DialogTitle>
                        <DialogDescription>워크스페이스 접근 권한을 부여할 이메일과 역할을 선택하세요.</DialogDescription>
                    </DialogHeader>
                    <div className='flex flex-col gap-3 p-4'>
                        <Field>
                            <FieldLabel htmlFor='invite-email' data-invalid={Boolean(form.formState.errors.email)}>
                                이메일 주소
                            </FieldLabel>
                            <Input
                                id='invite-email'
                                type='email'
                                placeholder='engineer@company.com'
                                aria-invalid={Boolean(form.formState.errors.email)}
                                {...form.register('email')}
                            />
                            <FieldError errors={[form.formState.errors.email]} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor='invite-role'>접근 권한 역할</FieldLabel>
                            <NativeSelect id='invite-role' {...form.register('role')}>
                                <option value='MEMBER'>MEMBER (조회 및 표준 배포)</option>
                                <option value='DEPLOY'>DEPLOY (자동화 봇 · 배포 전용)</option>
                            </NativeSelect>
                        </Field>
                    </div>
                    <DialogFooter>
                        <Button type='button' variant='ghost' size='sm' onClick={() => setIsOpen(false)}>
                            취소
                        </Button>
                        <Button type='submit' size='sm'>
                            초대 발송
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
