'use client'

import { useState, type FC, type FormEvent } from 'react'
import { Button } from '@shared/ui/button'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@shared/ui/dialog'
import { Field, FieldDescription, FieldLabel } from '@shared/ui/field'
import { Input } from '@shared/ui/input'

const DEFAULT_PROJECT_NAME = 'sharpening-console'

export const DialogDemo: FC = () => {
    const [isOpen, setIsOpen] = useState(false)
    const [projectName, setProjectName] = useState(DEFAULT_PROJECT_NAME)

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const submitted = new FormData(event.currentTarget).get('project-name')
        setProjectName(typeof submitted === 'string' && submitted.trim() !== '' ? submitted.trim() : DEFAULT_PROJECT_NAME)
        setIsOpen(false)
    }

    return (
        <div className='flex flex-wrap items-center gap-3'>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                <DialogTrigger asChild>
                    <Button variant='outline'>프로젝트 이름 변경</Button>
                </DialogTrigger>
                <DialogContent>
                    <form onSubmit={handleSubmit}>
                        <DialogHeader>
                            <DialogTitle>프로젝트 이름 변경</DialogTitle>
                            <DialogDescription>배포 URL과 대시보드에 표시되는 이름입니다.</DialogDescription>
                        </DialogHeader>
                        <div className='flex flex-col gap-3 p-4'>
                            <Field>
                                <FieldLabel htmlFor='dialog-demo-project-name'>프로젝트 이름</FieldLabel>
                                <Input id='dialog-demo-project-name' name='project-name' defaultValue={projectName} autoComplete='off' />
                                <FieldDescription>비워 두고 저장하면 기본 이름으로 돌아갑니다.</FieldDescription>
                            </Field>
                        </div>
                        <DialogFooter>
                            <DialogClose asChild>
                                <Button type='button' variant='ghost' size='sm'>
                                    취소
                                </Button>
                            </DialogClose>
                            <Button type='submit' size='sm'>
                                저장
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
            <p className='min-w-0 text-xs text-muted-foreground'>
                현재 이름 <span className='font-mono text-foreground'>{projectName}</span>
            </p>
        </div>
    )
}
