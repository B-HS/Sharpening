'use client'

import { createContext, use, type RefObject } from 'react'
import type { AdminMemberSuspendValues } from '@entities/admin-console/admin-console.schema'
import type { AdminMemberDetail, AdminViewState } from '@entities/admin-console/admin-console.type'

export type MemberDetailCheckState = Exclude<AdminViewState, 'empty'>

export type MemberDetailViewState = MemberDetailCheckState | 'deleted'

export type MemberDetailTab = 'overview' | 'requests' | 'changes'

export type MemberDetailValue = {
    member: AdminMemberDetail
    isLastOwner: boolean
    viewState: MemberDetailViewState
    tab: MemberDetailTab
    tabTriggersRef: RefObject<Partial<Record<MemberDetailTab, HTMLButtonElement | null>>>
    setViewState: (viewState: MemberDetailCheckState) => void
    setTab: (tab: MemberDetailTab) => void
    openTab: (tab: MemberDetailTab) => void
    savePermission: () => void
    discardPermission: () => void
    endSession: (sessionId: string) => void
    endAllSessions: () => void
    suspend: (values: AdminMemberSuspendValues) => void
    resume: () => void
}

export const MemberDetailContext = createContext<MemberDetailValue | null>(null)

export const useMemberDetail = () => {
    const detail = use(MemberDetailContext)

    if (detail === null) {
        throw new Error('useMemberDetail 은 MemberDetailProvider 안에서만 쓸 수 있습니다.')
    }

    return detail
}
