'use client'

import type { AdminMemberPermissionValues } from '@entities/admin-console/admin-console.schema'
import type { AdminMemberDetail } from '@entities/admin-console/admin-console.type'
import { createAdminStore } from '@features/admin-console/admin-store.client'

type MemberRecords = {
    savedById: Readonly<Partial<Record<string, AdminMemberDetail>>>
    deletedIds: readonly string[]
}

type MemberNeighborMove = Pick<HTMLAnchorElement, 'href' | 'rel'>

const memberRecords = createAdminStore<MemberRecords>({ savedById: {}, deletedIds: [] })
const permissionDraftById = new Map<string, AdminMemberPermissionValues>()
let neighborMove: MemberNeighborMove | null = null

export const useMemberRecords = memberRecords.useStoreState

export const saveMember = (member: AdminMemberDetail) =>
    memberRecords.updateState({ savedById: { ...memberRecords.getState().savedById, [member.id]: member } })

export const deleteMember = (memberId: string) => memberRecords.updateState({ deletedIds: [...memberRecords.getState().deletedIds, memberId] })

export const readPermissionDraft = (memberId: string) =>
    memberRecords.getState().deletedIds.includes(memberId) ? undefined : permissionDraftById.get(memberId)

export const writePermissionDraft = (memberId: string, draft: AdminMemberPermissionValues | null) => {
    if (draft) {
        permissionDraftById.set(memberId, draft)
        return
    }

    permissionDraftById.delete(memberId)
}

export const rememberNeighborMove = (move: MemberNeighborMove) => {
    neighborMove = move
}

export const takeNeighborRel = (memberId: string) => {
    const move = neighborMove
    neighborMove = null

    return move?.href.endsWith(`/${memberId}`) ? move.rel : null
}
