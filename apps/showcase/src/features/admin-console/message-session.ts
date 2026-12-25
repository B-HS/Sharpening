import type { MessageStoreValue } from '@features/admin-console/message-store-context.client'

type MessageSession = Pick<
    MessageStoreValue,
    'messages' | 'repliesByMessageId' | 'replyDraftByMessageId' | 'filter' | 'page' | 'selectedMessageId'
> & {
    heldUnreadIds: readonly string[]
}

let savedSession: MessageSession | null = null

export const readMessageSession = () => savedSession

export const saveMessageSession = (session: MessageSession) => {
    savedSession = session
}
