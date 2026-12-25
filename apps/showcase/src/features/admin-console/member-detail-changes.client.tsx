'use client'

import type { FC } from 'react'
import { MemberDetailChangeRows } from '@features/admin-console/member-detail-change-rows'
import { useMemberDetail } from '@features/admin-console/member-detail-context.client'

export const MemberDetailChanges: FC = () => {
    const { member } = useMemberDetail()

    return (
        <section aria-label='변경 이력' className='border-b border-border'>
            <MemberDetailChangeRows changes={member.changes} />
        </section>
    )
}
