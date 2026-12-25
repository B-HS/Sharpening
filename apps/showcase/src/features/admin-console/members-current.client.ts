'use client'

import type { AdminMember } from '@entities/admin-console/admin-console.type'
import { ADMIN_MEMBERS } from '@entities/admin-console/admin-member.constant'
import { useMemberRecords } from '@features/admin-console/member-detail-store.client'

export const useCurrentMembers = (): readonly AdminMember[] => {
    const { savedById, deletedIds } = useMemberRecords()

    return ADMIN_MEMBERS.filter(({ id }) => !deletedIds.includes(id)).map((member) => savedById[member.id] ?? member)
}
