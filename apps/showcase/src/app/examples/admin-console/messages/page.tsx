import type { Metadata } from 'next'
import { MessageEmptyScreen } from '@widgets/admin-console/message-empty-screen'

export const metadata: Metadata = {
    title: '07 메시지',
}

const AdminMessagesPage = () => <MessageEmptyScreen />

export default AdminMessagesPage
