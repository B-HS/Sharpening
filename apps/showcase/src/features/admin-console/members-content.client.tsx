'use client'

import { Users } from 'lucide-react'
import { useRef, type FC } from 'react'
import { flushSync } from 'react-dom'
import { AdminLoadError } from '@features/admin-console/admin-load-error.client'
import { MembersRail } from '@features/admin-console/members-rail.client'
import { useMembersStore } from '@features/admin-console/members-store-context.client'
import { MembersTable } from '@features/admin-console/members-table.client'
import { Button } from '@shared/ui/button'
import { Empty } from '@shared/ui/empty'

export const MembersContent: FC = () => {
    const listRef = useRef<HTMLDivElement>(null)

    const { viewState, members, matchedCount, setViewState, resetFilters } = useMembersStore()

    const showList = (update: () => void) => {
        flushSync(update)
        listRef.current?.focus({ preventScroll: true })
    }

    if (viewState === 'error') {
        return <AdminLoadError title='회원 목록을 불러오지 못했습니다' onRetry={() => setViewState('ready')} className='flex-1' />
    }

    if (members.length === 0) {
        return (
            <Empty
                icon={<Users className='size-6' />}
                title='등록된 회원이 없습니다'
                action={
                    <Button variant='outline' size='sm' onClick={() => showList(() => setViewState('ready'))}>
                        다시 불러오기
                    </Button>
                }
                className='flex-1'
            />
        )
    }

    const isLoading = viewState === 'loading'

    return (
        <div className='flex shrink-0 grow'>
            <div
                ref={listRef}
                role='group'
                tabIndex={-1}
                aria-label='회원 목록 영역'
                className='flex min-w-0 flex-1 flex-col border-border focus-visible:-outline-offset-1 2xl:border-e'>
                {isLoading || matchedCount > 0 ? (
                    <MembersTable isLoading={isLoading} />
                ) : (
                    <Empty
                        icon={<Users className='size-6' />}
                        title='조건에 맞는 회원이 없습니다'
                        action={
                            <Button variant='outline' size='sm' onClick={() => showList(resetFilters)}>
                                필터 초기화
                            </Button>
                        }
                        className='flex-1'
                    />
                )}
            </div>
            <MembersRail />
        </div>
    )
}
