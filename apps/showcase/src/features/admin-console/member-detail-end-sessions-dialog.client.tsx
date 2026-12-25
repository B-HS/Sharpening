'use client'

import { useState, type FC } from 'react'
import { useMemberDetail } from '@features/admin-console/member-detail-context.client'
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

type MemberDetailEndSessionsDialogProps = {
    onEnded: () => void
}

export const MemberDetailEndSessionsDialog: FC<MemberDetailEndSessionsDialogProps> = ({ onEnded }) => {
    const { member, endAllSessions } = useMemberDetail()
    const { sessions } = member

    const [targetSessions, setTargetSessions] = useState(sessions)

    const hasCurrentSession = targetSessions.some(({ isCurrent }) => isCurrent)

    const handleCloseAutoFocus = (event: Event) => {
        if (sessions.length === 0) {
            event.preventDefault()
            onEnded()
        }
    }

    return (
        <AlertDialog onOpenChange={(isOpen) => isOpen && setTargetSessions(sessions)}>
            <AlertDialogTrigger asChild>
                <Button type='button' variant='ghost' size='bar' disabled={sessions.length === 0} className='w-full px-0'>
                    전체 종료
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent onCloseAutoFocus={handleCloseAutoFocus}>
                <AlertDialogHeader className='border-b-0'>
                    <AlertDialogTitle>활성 세션을 모두 종료할까요?</AlertDialogTitle>
                    <AlertDialogDescription className='tabular-nums'>
                        세션 {targetSessions.length}개가 종료됩니다.{hasCurrentSession && ' 접속 중인 세션도 포함됩니다.'} 회원은 다시 로그인해야
                        합니다.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>취소</AlertDialogCancel>
                    <AlertDialogAction onClick={endAllSessions}>전체 종료</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
