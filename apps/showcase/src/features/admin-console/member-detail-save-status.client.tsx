'use client'

import type { FC } from 'react'
import { useMemberDetail } from '@features/admin-console/member-detail-context.client'
import { usePermissionChanges } from '@features/admin-console/member-detail-permission-changes.client'
import { Marker } from '@shared/ui/marker'

const UNAVAILABLE_LABEL = {
    loading: '불러오는 중',
    error: '불러오지 못함',
    forbidden: '권한 없음',
    deleted: '삭제한 회원',
} as const

export const MemberDetailSaveStatus: FC = () => {
    const { member, viewState } = useMemberDetail()
    const changes = usePermissionChanges()

    if (viewState !== 'ready') {
        return <span role='status'>{UNAVAILABLE_LABEL[viewState]}</span>
    }

    return (
        <span role='status'>
            {changes.length > 0 ? (
                <Marker tone='warning' label={`저장하지 않은 변경 ${changes.length}개`} />
            ) : (
                <>
                    마지막 수정 <span className='font-mono'>{member.updatedAt}</span>
                </>
            )}
        </span>
    )
}
