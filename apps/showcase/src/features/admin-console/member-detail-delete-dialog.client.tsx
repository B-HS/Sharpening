'use client'

import { useRouter } from 'next/navigation'
import type { FC } from 'react'
import { toast } from 'sonner'
import { ADMIN_ROUTE } from '@entities/admin-console/admin-console.constant'
import { useMemberDetail } from '@features/admin-console/member-detail-context.client'
import { deleteMember } from '@features/admin-console/member-detail-store.client'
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

export const MemberDetailDeleteDialog: FC = () => {
    const router = useRouter()
    const { member, isLastOwner } = useMemberDetail()

    const handleDelete = () => {
        deleteMember(member.id)
        router.push(ADMIN_ROUTE.members)
        toast.success('회원을 삭제했습니다.', { description: member.email })
    }

    return (
        <>
            <div className='flex min-w-0 flex-1 items-center gap-2 px-3'>
                <h3 className='shrink-0 font-medium text-foreground'>회원 삭제</h3>
                <p className='min-w-0 truncate text-2xs leading-normal text-muted-foreground'>
                    {isLastOwner ? '마지막 활성 소유자' : '되돌릴 수 없음'}
                </p>
            </div>
            <AlertDialog>
                <div className='flex w-20 border-s border-border'>
                    <AlertDialogTrigger asChild>
                        <Button type='button' variant='destructive' size='bar' disabled={isLastOwner} className='w-full'>
                            삭제
                        </Button>
                    </AlertDialogTrigger>
                </div>
                <AlertDialogContent>
                    <AlertDialogHeader className='border-b-0'>
                        <AlertDialogTitle>{member.name} 회원을 삭제할까요?</AlertDialogTitle>
                        <AlertDialogDescription className='tabular-nums'>
                            {member.storageUsedGb > 0 ? `계정과 저장 파일 ${member.storageUsedGb}GB가 삭제됩니다.` : '계정이 삭제됩니다.'} 되돌릴 수
                            없습니다.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>취소</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete}>회원 삭제</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    )
}
