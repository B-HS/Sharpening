'use client'

import type { FC } from 'react'
import { useMemberDetail } from '@features/admin-console/member-detail-context.client'
import { BreadcrumbPage } from '@shared/ui/breadcrumb'

export const MemberDetailTitle: FC = () => {
    const { member, viewState } = useMemberDetail()

    return <BreadcrumbPage className='truncate leading-normal'>{viewState === 'ready' ? member.name : '회원 상세'}</BreadcrumbPage>
}
