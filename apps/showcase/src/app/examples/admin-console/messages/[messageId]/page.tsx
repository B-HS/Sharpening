import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ADMIN_MESSAGES } from '@entities/admin-console/admin-message.constant'
import { MessageDetailScreen } from '@widgets/admin-console/message-detail-screen'

type AdminMessageDetailPageProps = {
    params: Promise<{ messageId: string }>
}

export const metadata: Metadata = {
    title: '07 메시지 상세',
}

export const dynamicParams = false

export const generateStaticParams = () => ADMIN_MESSAGES.map(({ id }) => ({ messageId: id }))

const AdminMessageDetailPage = async ({ params }: AdminMessageDetailPageProps) => {
    const { messageId } = await params
    const message = ADMIN_MESSAGES.find(({ id }) => id === messageId)

    if (!message) {
        notFound()
    }

    return <MessageDetailScreen message={message} />
}

export default AdminMessageDetailPage
