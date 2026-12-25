'use client'

import { useEffect, type FC } from 'react'
import { useFormContext } from 'react-hook-form'
import type { AdminMemberPermissionValues } from '@entities/admin-console/admin-console.schema'
import { AdminLeaveGuard } from '@features/admin-console/admin-leave-guard.client'
import { useMemberDetail } from '@features/admin-console/member-detail-context.client'
import { usePermissionChanges } from '@features/admin-console/member-detail-permission-changes.client'
import { rememberNeighborMove, writePermissionDraft } from '@features/admin-console/member-detail-store.client'

export const MemberDetailLeaveGuard: FC = () => {
    const { member, discardPermission } = useMemberDetail()
    const { getValues } = useFormContext<AdminMemberPermissionValues>()
    const hasUnsavedChanges = usePermissionChanges().length > 0

    useEffect(() => {
        writePermissionDraft(member.id, hasUnsavedChanges ? getValues() : null)
    })

    return (
        <AdminLeaveGuard
            hasUnsavedChanges={hasUnsavedChanges}
            onDiscard={(link) => {
                discardPermission()
                rememberNeighborMove(link)
            }}
        />
    )
}
