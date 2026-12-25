'use client'

import type { FC } from 'react'
import { flushSync } from 'react-dom'
import { Reply } from 'lucide-react'
import { MESSAGE_REPLY_ELEMENT_ID } from '@features/admin-console/message-reply-element-id.constant'
import { useMessageStore } from '@features/admin-console/message-store-context.client'
import { Button } from '@shared/ui/button'

type MessageReplyButtonProps = {
    messageId: string
}

export const MessageReplyButton: FC<MessageReplyButtonProps> = ({ messageId }) => {
    const { detailViewState, messages, replyDraftByMessageId, updateReplyDraft } = useMessageStore()
    const isReady = detailViewState === 'ready'
    const isComposerOpen = replyDraftByMessageId[messageId]?.isOpen ?? false

    const handleReply = () => {
        flushSync(() => updateReplyDraft(messageId, { isOpen: true }))
        document.getElementById(MESSAGE_REPLY_ELEMENT_ID.body)?.focus({ preventScroll: true })
        document.getElementById(MESSAGE_REPLY_ELEMENT_ID.form)?.scrollIntoView({ block: 'nearest' })
    }

    if (!messages.some(({ id }) => id === messageId)) {
        return null
    }

    return (
        <div className='flex border-s border-border'>
            <Button
                id={MESSAGE_REPLY_ELEMENT_ID.trigger}
                type='button'
                variant={isReady && !isComposerOpen ? 'signal' : 'ghost'}
                size='bar'
                disabled={!isReady}
                onClick={handleReply}>
                <Reply />
                답장
            </Button>
        </div>
    )
}
