'use client'

import Link from 'next/link'
import type { FC, ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { MailX } from 'lucide-react'
import { ADMIN_ROUTE } from '@entities/admin-console/admin-console.constant'
import { AdminLoadError } from '@features/admin-console/admin-load-error.client'
import { MESSAGE_DETAIL_TITLE_ID } from '@features/admin-console/message-detail-element-id.constant'
import { useMessageStore } from '@features/admin-console/message-store-context.client'
import { Button } from '@shared/ui/button'
import { Empty } from '@shared/ui/empty'

type MessageDetailGateProps = {
    messageId: string
    skeleton: ReactNode
    children: ReactNode
}

export const MessageDetailGate: FC<MessageDetailGateProps> = ({ messageId, skeleton, children }) => {
    const { detailViewState, messages, setDetailViewState } = useMessageStore()

    const handleRetry = () => {
        flushSync(() => setDetailViewState('ready'))
        document.getElementById(MESSAGE_DETAIL_TITLE_ID)?.focus({ preventScroll: true })
    }

    if (!messages.some(({ id }) => id === messageId)) {
        return (
            <Empty
                icon={<MailX className='size-6' />}
                title='삭제한 메시지입니다'
                action={
                    <Button asChild variant='outline' size='sm'>
                        <Link href={ADMIN_ROUTE.messages}>메시지 목록으로</Link>
                    </Button>
                }
                className='flex-1'
            />
        )
    }

    return (
        <div className='flex shrink-0 grow flex-col overflow-clip'>
            {detailViewState === 'loading' && skeleton}
            {detailViewState === 'error' && <AdminLoadError title='메시지를 불러오지 못했습니다' onRetry={handleRetry} className='flex-1' />}
            {detailViewState === 'ready' && children}
        </div>
    )
}
