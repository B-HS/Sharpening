'use client'

import type { FC } from 'react'
import { toast } from 'sonner'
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

export const WorkspaceDeleteDialog: FC = () => (
    <AlertDialog>
        <AlertDialogTrigger asChild>
            <Button variant='destructive' size='bar' className='border-r-0 border-l border-destructive/35'>
                워크스페이스 삭제
            </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>워크스페이스를 삭제하시겠습니까?</AlertDialogTitle>
                <AlertDialogDescription>모든 배포 기록과 API 토큰이 영구적으로 폐기되며 복구할 수 없습니다.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel>취소</AlertDialogCancel>
                <AlertDialogAction onClick={() => toast.error('프로덕션 삭제 보호 정책에 의해 차단되었습니다.')}>영구 삭제</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
)
