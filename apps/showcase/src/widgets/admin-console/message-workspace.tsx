import type { FC, ReactNode } from 'react'
import { ADMIN_MESSAGE_LIST_ITEMS } from '@entities/admin-console/admin-message.constant'
import { MessageStoreProvider } from '@features/admin-console/message-store-provider.client'
import { MessageListPane } from '@widgets/admin-console/message-list-pane'

type MessageWorkspaceProps = {
    children: ReactNode
}

export const MessageWorkspace: FC<MessageWorkspaceProps> = ({ children }) => (
    <MessageStoreProvider initialMessages={ADMIN_MESSAGE_LIST_ITEMS}>
        <MessageListPane />
        {children}
    </MessageStoreProvider>
)
