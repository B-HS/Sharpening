'use client'

import { useRef, type FC } from 'react'
import { ADMIN_ROW_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { useMemberDetail } from '@features/admin-console/member-detail-context.client'
import { MemberDetailEndSessionsDialog } from '@features/admin-console/member-detail-end-sessions-dialog.client'
import { MemberDetailListSection } from '@features/admin-console/member-detail-list-section'
import { cn } from '@shared/lib/cn'
import { Button } from '@shared/ui/button'
import { Empty } from '@shared/ui/empty'
import { Marker } from '@shared/ui/marker'

type MemberDetailSessionsProps = {
    pairedRowCount: number
}

export const MemberDetailSessions: FC<MemberDetailSessionsProps> = ({ pairedRowCount }) => {
    const listRef = useRef<HTMLDivElement>(null)

    const { member, endSession } = useMemberDetail()
    const { sessions } = member
    const currentSessionCount = sessions.filter(({ isCurrent }) => isCurrent).length

    const handleEndSession = (sessionId: string) => {
        endSession(sessionId)
        listRef.current?.focus()
    }

    return (
        <MemberDetailListSection
            headingId='member-sessions-heading'
            title='활성 세션'
            count={sessions.length}
            footStatus={`접속 중 ${currentSessionCount} · 대기 ${sessions.length - currentSessionCount}`}
            footAction={
                <div className='flex w-20 border-s border-border'>
                    <MemberDetailEndSessionsDialog onEnded={() => listRef.current?.focus()} />
                </div>
            }>
            <div ref={listRef} role='group' tabIndex={-1} aria-label='활성 세션 목록' className='focus-visible:-outline-offset-1 xl:min-h-36'>
                {sessions.length === 0 ? (
                    <Empty title='활성 세션이 없습니다' className='h-36 min-h-0 p-3' />
                ) : (
                    <ul>
                        {sessions.map((session) => (
                            <li key={session.id} className={cn(ADMIN_ROW_CLASS.single, sessions.length < pairedRowCount && 'xl:last:border-b')}>
                                <div className='flex min-w-0 flex-1 items-center gap-3 px-3'>
                                    <span className='min-w-0 flex-1 truncate leading-normal text-foreground tabular-nums'>
                                        {session.deviceLabel}
                                        <span className='text-muted-foreground'> · {session.browserLabel}</span>
                                    </span>
                                    <span className='shrink-0 text-2xs text-muted-foreground @max-md:hidden'>{session.locationLabel}</span>
                                    {session.isCurrent ? (
                                        <Marker tone='success' label='접속 중' className='w-28 shrink-0 justify-end' />
                                    ) : (
                                        <time className='w-28 shrink-0 text-end font-mono text-2xs leading-none text-muted-foreground tabular-nums'>
                                            {session.lastActiveAt}
                                        </time>
                                    )}
                                </div>
                                <Button
                                    type='button'
                                    variant='ghost'
                                    size='bar-sm'
                                    aria-label={`${session.deviceLabel} ${session.browserLabel} 세션 종료`}
                                    onClick={() => handleEndSession(session.id)}
                                    className='w-11 border-s border-border px-0'>
                                    종료
                                </Button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </MemberDetailListSection>
    )
}
