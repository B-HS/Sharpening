import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ADMIN_MEMBER_DETAILS } from '@entities/admin-console/admin-member-detail.constant'
import { MemberDetailScreen } from '@widgets/admin-console/member-detail-screen'

type AdminMemberDetailPageProps = {
    params: Promise<{ memberId: string }>
}

export const metadata: Metadata = {
    title: '07 회원 상세',
}

export const dynamicParams = false

export const generateStaticParams = () => ADMIN_MEMBER_DETAILS.map(({ id }) => ({ memberId: id }))

const AdminMemberDetailPage = async ({ params }: AdminMemberDetailPageProps) => {
    const { memberId } = await params
    const member = ADMIN_MEMBER_DETAILS.find(({ id }) => id === memberId)

    if (!member) {
        notFound()
    }

    return <MemberDetailScreen member={member} />
}

export default AdminMemberDetailPage
