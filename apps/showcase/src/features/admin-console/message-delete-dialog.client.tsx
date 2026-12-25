'use client'

import { useRouter } from 'next/navigation'
import { startTransition, type FC } from 'react'
import { Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { ADMIN_ROUTE } from '@entities/admin-console/admin-console.constant'
import { MessageIconCell } from '@features/admin-console/message-icon-cell.client'
import { useMessageStore } from '@features/admin-console/message-store-context.client'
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

type MessageDeleteDialogProps = {
    messageId: string
    subject: string
}

export const MessageDeleteDialog: FC<MessageDeleteDialogProps> = ({ messageId, subject }) => {
    const router = useRouter()
    const { removeMessage } = useMessageStore()

    const handleDelete = () => {
        startTransition(() => {
            removeMessage(messageId)
            router.push(ADMIN_ROUTE.messages)
        })
        toast.success('메시지를 삭제했습니다.')
    }

    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <MessageIconCell label='삭제'>
                    <Trash2 className='size-4' />
                </MessageIconCell>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader className='border-b-0'>
                    <AlertDialogTitle>메시지를 삭제할까요?</AlertDialogTitle>
                    <AlertDialogDescription>&quot;{subject}&quot; 메시지와 첨부가 삭제되며 복구할 수 없습니다.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>취소</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete}>삭제</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
