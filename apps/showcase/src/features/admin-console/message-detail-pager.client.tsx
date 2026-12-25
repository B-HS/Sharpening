'use client'

import { useEffect, useRef, type FC } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { MESSAGE_DETAIL_TITLE_ID } from '@features/admin-console/message-detail-element-id.constant'
import { MessageNeighborCell } from '@features/admin-console/message-neighbor-cell.client'
import { useMessageStore } from '@features/admin-console/message-store-context.client'

type MessageDetailPagerProps = {
    messageId: string
}

export const MessageDetailPager: FC<MessageDetailPagerProps> = ({ messageId }) => {
    const navRef = useRef<HTMLElement>(null)

    const { messages, neighborMoveRef, visibleMessages } = useMessageStore()
    const messageIndex = messages.findIndex(({ id }) => id === messageId)
    const isInStore = messageIndex !== -1
    const previousMessage = isInStore ? messages.slice(0, messageIndex).findLast((message) => visibleMessages.includes(message)) : undefined
    const nextMessage = isInStore ? messages.slice(messageIndex + 1).find((message) => visibleMessages.includes(message)) : undefined

    useEffect(() => {
        const move = neighborMoveRef.current
        neighborMoveRef.current = null

        if (move?.messageId !== messageId) {
            return
        }

        const focusTarget =
            navRef.current?.querySelector<HTMLElement>(`a[rel=${move.rel}]`) ??
            navRef.current?.querySelector<HTMLElement>('a') ??
            document.getElementById(MESSAGE_DETAIL_TITLE_ID)

        focusTarget?.focus({ preventScroll: true })
    }, [messageId, neighborMoveRef])

    return (
        <nav ref={navRef} aria-label='메시지 이동' className='flex items-stretch'>
            <MessageNeighborCell neighborId={previousMessage?.id} rel='prev' label='이전 메시지'>
                <ChevronUp />
                <span>이전</span>
            </MessageNeighborCell>
            <MessageNeighborCell neighborId={nextMessage?.id} rel='next' label='다음 메시지'>
                <ChevronDown />
                <span>다음</span>
            </MessageNeighborCell>
        </nav>
    )
}
