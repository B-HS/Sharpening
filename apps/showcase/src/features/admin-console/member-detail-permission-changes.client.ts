'use client'

import { useFormContext, useWatch } from 'react-hook-form'
import type { AdminMemberPermissionValues } from '@entities/admin-console/admin-console.schema'
import { describeRoleChange, describeStorageLimitChange } from '@entities/admin-console/admin-format'
import { useMemberDetail } from '@features/admin-console/member-detail-context.client'

export const describePermissionChanges = (saved: AdminMemberPermissionValues, next: AdminMemberPermissionValues): readonly string[] => [
    ...(saved.role === next.role ? [] : [describeRoleChange(saved.role, next.role)]),
    ...(saved.storageLimitGb === next.storageLimitGb ? [] : [describeStorageLimitChange(saved.storageLimitGb, next.storageLimitGb)]),
    ...(saved.memo === next.memo ? [] : ['메모 수정']),
]

export const usePermissionChanges = () => {
    const { member } = useMemberDetail()
    const { control } = useFormContext<AdminMemberPermissionValues>()
    const [role, storageLimitGb, memo] = useWatch({ control, name: ['role', 'storageLimitGb', 'memo'] })

    return describePermissionChanges(member, { role, storageLimitGb, memo })
}
