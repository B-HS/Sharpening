'use client'

import Link from 'next/link'
import { Lock, UserX } from 'lucide-react'
import type { FC, ReactNode } from 'react'
import { ADMIN_ROUTE } from '@entities/admin-console/admin-console.constant'
import { AdminLoadError } from '@features/admin-console/admin-load-error.client'
import { useMemberDetail } from '@features/admin-console/member-detail-context.client'
import { MemberDetailSkeleton } from '@features/admin-console/member-detail-skeleton'
import { Button } from '@shared/ui/button'
import { Empty } from '@shared/ui/empty'

type MemberDetailViewProps = {
    children: ReactNode
}

export const MemberDetailView: FC<MemberDetailViewProps> = ({ children }) => {
    const { member, viewState, setViewState } = useMemberDetail()

    return (
        <div className='flex grow flex-col overflow-hidden'>
            <div className='relative -mb-px flex grow flex-col'>
                {viewState !== 'ready' && <h1 className='sr-only'>회원 상세</h1>}
                {viewState === 'ready' && children}
                {viewState === 'loading' && <MemberDetailSkeleton hasSuspension={member.suspension !== null} />}
                {viewState === 'error' && (
                    <AdminLoadError title='회원 정보를 불러오지 못했습니다' onRetry={() => setViewState('ready')} className='flex-1' />
                )}
                {viewState === 'deleted' && (
                    <Empty
                        icon={<UserX className='size-6' />}
                        title='삭제한 회원입니다'
                        action={
                            <Button asChild variant='outline' size='sm'>
                                <Link href={ADMIN_ROUTE.members}>회원 목록으로</Link>
                            </Button>
                        }
                        className='flex-1'
                    />
                )}
                {viewState === 'forbidden' && (
                    <Empty
                        icon={<Lock className='size-6' />}
                        title='이 회원을 볼 권한이 없습니다'
                        description='소유자에게 권한을 요청하세요.'
                        action={
                            <Button asChild variant='outline' size='sm'>
                                <Link href={ADMIN_ROUTE.members}>목록으로</Link>
                            </Button>
                        }
                        className='flex-1'
                    />
                )}
            </div>
        </div>
    )
}
