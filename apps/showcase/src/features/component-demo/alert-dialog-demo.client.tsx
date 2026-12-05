'use client'

import { useRef, useState, type FC } from 'react'
import { flushSync } from 'react-dom'
import { GitBranch, RotateCcw, Trash2 } from 'lucide-react'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@shared/ui/alert-dialog'
import { Button } from '@shared/ui/button'
import { Field, FieldDescription, FieldLabel } from '@shared/ui/field'
import { Input } from '@shared/ui/input'

const BRANCH_NAME = 'preview/billing-v2'

const WORKSPACE_NAME = 'sharpening-console'

export const AlertDialogDemo: FC = () => {
    const deleteBranchButtonRef = useRef<HTMLButtonElement>(null)
    const restoreBranchButtonRef = useRef<HTMLButtonElement>(null)
    const deleteWorkspaceButtonRef = useRef<HTMLButtonElement>(null)
    const cancelScheduleButtonRef = useRef<HTMLButtonElement>(null)
    const [isBranchDeleted, setIsBranchDeleted] = useState(false)
    const [isWorkspaceDialogOpen, setIsWorkspaceDialogOpen] = useState(false)
    const [confirmText, setConfirmText] = useState('')
    const [isWorkspaceScheduledForDeletion, setIsWorkspaceScheduledForDeletion] = useState(false)

    const handleWorkspaceDialogOpenChange = (isOpen: boolean) => {
        setIsWorkspaceDialogOpen(isOpen)
        setConfirmText('')
    }

    const focusReplacement = (event: Event, replacement: HTMLButtonElement | null) => {
        if (!replacement) {
            return
        }

        event.preventDefault()
        replacement.focus()
    }

    const handleBranchRestore = () => {
        flushSync(() => setIsBranchDeleted(false))
        deleteBranchButtonRef.current?.focus()
    }

    const handleScheduleCancel = () => {
        flushSync(() => setIsWorkspaceScheduledForDeletion(false))
        deleteWorkspaceButtonRef.current?.focus()
    }

    return (
        <div className='flex max-w-2xl flex-col gap-5'>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>기본 · 취소와 파괴적 실행 · 실행 뒤 포커스 이동</p>
                <div className='flex min-w-0 items-center gap-3'>
                    {isBranchDeleted ? (
                        <Button ref={restoreBranchButtonRef} variant='outline' onClick={handleBranchRestore}>
                            <RotateCcw />
                            브랜치 복구
                        </Button>
                    ) : (
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button ref={deleteBranchButtonRef} variant='destructive'>
                                    <Trash2 />
                                    브랜치 삭제
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent onCloseAutoFocus={(event) => focusReplacement(event, restoreBranchButtonRef.current)}>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>브랜치를 삭제하시겠습니까?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        {BRANCH_NAME} 브랜치와 연결된 프리뷰 배포 4건이 함께 삭제되며 되돌릴 수 없습니다.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>취소</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => setIsBranchDeleted(true)}>삭제</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    )}
                    <p className='inline-flex min-w-0 items-center gap-1.5 text-xs leading-none text-muted-foreground [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0'>
                        <GitBranch />
                        <span className='min-w-0 truncate font-mono leading-normal text-foreground'>{BRANCH_NAME}</span>
                        <span className='shrink-0'>{isBranchDeleted ? '삭제됨' : '활성'}</span>
                    </p>
                </div>
            </section>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>바 트리거 · 이름을 입력해야 실행 가능</p>
                <div className='flex h-10 items-stretch border border-border bg-card'>
                    <span className='flex min-w-0 flex-1 items-center truncate px-3 font-mono text-xs text-foreground'>{WORKSPACE_NAME}</span>
                    {isWorkspaceScheduledForDeletion ? (
                        <Button
                            ref={cancelScheduleButtonRef}
                            variant='ghost'
                            size='bar'
                            className='border-s border-border'
                            onClick={handleScheduleCancel}>
                            삭제 예약 취소
                        </Button>
                    ) : (
                        <AlertDialog open={isWorkspaceDialogOpen} onOpenChange={handleWorkspaceDialogOpenChange}>
                            <AlertDialogTrigger asChild>
                                <Button ref={deleteWorkspaceButtonRef} variant='destructive' size='bar' className='border-s border-border'>
                                    워크스페이스 삭제
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent onCloseAutoFocus={(event) => focusReplacement(event, cancelScheduleButtonRef.current)}>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>워크스페이스를 삭제하시겠습니까?</AlertDialogTitle>
                                    <AlertDialogDescription>모든 배포 기록과 API 토큰이 7일 뒤 영구적으로 폐기됩니다.</AlertDialogDescription>
                                </AlertDialogHeader>
                                <div className='p-4'>
                                    <Field>
                                        <FieldLabel htmlFor='alert-dialog-demo-confirm'>워크스페이스 이름</FieldLabel>
                                        <Input
                                            id='alert-dialog-demo-confirm'
                                            value={confirmText}
                                            onChange={(event) => setConfirmText(event.target.value)}
                                            placeholder={WORKSPACE_NAME}
                                            autoComplete='off'
                                        />
                                        <FieldDescription>확인을 위해 {WORKSPACE_NAME} 을 그대로 입력하세요.</FieldDescription>
                                    </Field>
                                </div>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>취소</AlertDialogCancel>
                                    <AlertDialogAction
                                        disabled={confirmText !== WORKSPACE_NAME}
                                        onClick={() => setIsWorkspaceScheduledForDeletion(true)}>
                                        삭제 예약
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    )}
                </div>
                <p className='text-xs text-muted-foreground'>
                    상태 <span className='text-foreground'>{isWorkspaceScheduledForDeletion ? '7일 뒤 삭제 예약됨' : '운영 중'}</span>
                </p>
            </section>
        </div>
    )
}
