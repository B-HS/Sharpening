'use client'

import type { FC } from 'react'
import { useMemberDetail } from '@features/admin-console/member-detail-context.client'
import { usePermissionChanges } from '@features/admin-console/member-detail-permission-changes.client'
import { Button } from '@shared/ui/button'

const DISABLED_CLASS = 'aria-disabled:pointer-events-none aria-disabled:opacity-40'

export const MemberDetailSaveActions: FC = () => {
    const { viewState, savePermission, discardPermission } = useMemberDetail()
    const changes = usePermissionChanges()

    const isDisabled = viewState !== 'ready' || changes.length === 0

    return (
        <>
            <div className='flex border-s border-border'>
                <Button
                    type='button'
                    variant='ghost'
                    size='bar'
                    aria-disabled={isDisabled}
                    onClick={isDisabled ? undefined : discardPermission}
                    className={DISABLED_CLASS}>
                    되돌리기
                </Button>
            </div>
            <div className='flex border-s border-border'>
                <Button
                    type='button'
                    variant='signal'
                    size='bar'
                    aria-disabled={isDisabled}
                    onClick={isDisabled ? undefined : savePermission}
                    className={DISABLED_CLASS}>
                    저장
                </Button>
            </div>
        </>
    )
}
