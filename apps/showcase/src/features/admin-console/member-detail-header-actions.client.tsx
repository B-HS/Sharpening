'use client'

import { ChevronDown, ChevronUp } from 'lucide-react'
import { useEffect, useRef, type FC } from 'react'
import { toast } from 'sonner'
import { ADMIN_MEMBERS } from '@entities/admin-console/admin-member.constant'
import { AdminViewStateMenu } from '@features/admin-console/admin-view-state-menu.client'
import { useMemberDetail, type MemberDetailCheckState } from '@features/admin-console/member-detail-context.client'
import { useListedMembers } from '@features/admin-console/member-detail-listed-members.client'
import { MemberDetailNeighborCell } from '@features/admin-console/member-detail-neighbor-cell.client'
import { takeNeighborRel, useMemberRecords } from '@features/admin-console/member-detail-store.client'
import { DropdownMenuItem } from '@shared/ui/dropdown-menu'

const CHECK_STATES: readonly MemberDetailCheckState[] = ['ready', 'loading', 'error', 'forbidden']

export const MemberDetailHeaderActions: FC = () => {
    const navRef = useRef<HTMLElement>(null)

    const { member, viewState, setViewState } = useMemberDetail()
    const { deletedIds } = useMemberRecords()
    const listedMembers = useListedMembers()

    const isListed = listedMembers.some(({ id }) => id === member.id)
    const orderedMembers = isListed ? listedMembers : ADMIN_MEMBERS.filter(({ id }) => id === member.id || !deletedIds.includes(id))
    const memberIndex = orderedMembers.findIndex(({ id }) => id === member.id)
    const neighborCells = [
        { rel: 'prev' as const, label: '이전 회원', neighbor: orderedMembers[memberIndex - 1], Icon: ChevronUp },
        { rel: 'next' as const, label: '다음 회원', neighbor: orderedMembers[memberIndex + 1], Icon: ChevronDown },
    ]

    const handleCopyEmail = async () => {
        try {
            await navigator.clipboard.writeText(member.email)
            toast.success('이메일을 복사했습니다.', { description: member.email })
        } catch {
            toast.error('복사하지 못했습니다.', { description: '클립보드 접근 권한을 확인하세요.' })
        }
    }

    useEffect(() => {
        const rel = takeNeighborRel(member.id)

        if (!rel) {
            return
        }

        const focusTarget = navRef.current?.querySelector<HTMLElement>(`a[rel=${rel}]`) ?? navRef.current?.querySelector<HTMLElement>('a')

        focusTarget?.focus({ preventScroll: true })
    }, [member.id])

    return (
        <>
            <nav ref={navRef} aria-label='회원 이동' className='flex items-stretch'>
                {neighborCells.map(({ rel, label, neighbor, Icon }) => (
                    <div key={rel} className='flex w-10 border-s border-border'>
                        <MemberDetailNeighborCell neighbor={neighbor} rel={rel} label={label}>
                            <Icon className='size-4' />
                        </MemberDetailNeighborCell>
                    </div>
                ))}
            </nav>
            {viewState !== 'deleted' && (
                <AdminViewStateMenu
                    states={CHECK_STATES}
                    value={viewState}
                    onValueChange={setViewState}
                    triggerLabel='더보기'
                    leadingItems={viewState === 'ready' && <DropdownMenuItem onSelect={() => void handleCopyEmail()}>이메일 복사</DropdownMenuItem>}
                />
            )}
        </>
    )
}
