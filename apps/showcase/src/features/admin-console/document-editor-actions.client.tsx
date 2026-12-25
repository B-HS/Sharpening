'use client'

import type { FC, MouseEvent } from 'react'
import { useDocumentEditor } from '@features/admin-console/document-editor-context.client'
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

const CELL_CLASS = 'flex items-stretch border-s border-border'
const DISABLED_CLASS = 'aria-disabled:pointer-events-none aria-disabled:opacity-40'

export const DocumentEditorActions: FC = () => {
    const { changedLabels, hasUnsavedChanges, isSaving, jsonIssue, viewState, save, revert } = useDocumentEditor()
    const revertTarget = changedLabels.length > 0 ? changedLabels.join(', ') : 'JSON 입력'
    const isBusy = viewState !== 'ready' || isSaving
    const isRevertDisabled = isBusy || !hasUnsavedChanges
    const isSaveDisabled = isBusy || changedLabels.length === 0 || jsonIssue !== null

    const handleRevertOpen = (event: MouseEvent<HTMLButtonElement>) => {
        if (isRevertDisabled) {
            event.preventDefault()
        }
    }

    return (
        <>
            <div className={CELL_CLASS}>
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button
                            type='button'
                            size='bar'
                            variant='ghost'
                            aria-disabled={isRevertDisabled}
                            onClick={handleRevertOpen}
                            className={DISABLED_CLASS}>
                            되돌리기
                        </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader className='border-b-0'>
                            <AlertDialogTitle>변경을 되돌릴까요?</AlertDialogTitle>
                            <AlertDialogDescription>마지막으로 저장한 값으로 바뀝니다. 바뀌는 항목: {revertTarget}</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>취소</AlertDialogCancel>
                            <AlertDialogAction onClick={revert}>되돌리기</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
            <div className={CELL_CLASS}>
                <Button
                    type='button'
                    size='bar'
                    variant='signal'
                    aria-disabled={isSaveDisabled}
                    onClick={isSaveDisabled ? undefined : save}
                    className={DISABLED_CLASS}>
                    저장
                </Button>
            </div>
        </>
    )
}
