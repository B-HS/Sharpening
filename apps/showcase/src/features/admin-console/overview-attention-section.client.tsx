'use client'

import Link from 'next/link'
import { useState, type FC } from 'react'
import { ADMIN_ROW_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { ADMIN_ATTENTION_LEVEL_LABEL, ADMIN_ATTENTION_TARGET_LABEL, ADMIN_ROUTE } from '@entities/admin-console/admin-console.constant'
import type { AdminAttentionItem, AdminMember } from '@entities/admin-console/admin-console.type'
import { ADMIN_ATTENTION_ITEMS } from '@entities/admin-console/admin-overview.constant'
import { useCurrentMembers } from '@features/admin-console/members-current.client'
import { getStorageRate, getStorageTone } from '@features/admin-console/members-storage'
import { readMessageSession } from '@features/admin-console/message-session'
import { OverviewFootLink } from '@features/admin-console/overview-foot-link.client'
import { OVERVIEW_ROW } from '@features/admin-console/overview-row.constant'
import { OverviewSection } from '@features/admin-console/overview-section.client'
import { cn } from '@shared/lib/cn'
import { Marker } from '@shared/ui/marker'

const STORAGE_ITEM_IDS: readonly string[] = ['att-2', 'att-3', 'att-5']
const UNSUSPEND_ITEM_ID = 'att-4'

const getCurrentMemberItem = (item: AdminAttentionItem, members: readonly AdminMember[]): AdminAttentionItem | null => {
    const member = members.find(({ id }) => item.href === `${ADMIN_ROUTE.members}/${id}`)

    if (!member || (item.id === UNSUSPEND_ITEM_ID && member.status !== 'suspended')) {
        return null
    }

    if (!STORAGE_ITEM_IDS.includes(item.id)) {
        return item
    }

    const rate = getStorageRate(member)
    const level = getStorageTone(rate)
    const usageLabel = level === 'destructive' ? '용량 한도 도달, 업로드 중단' : `저장 용량 ${rate}% 사용`

    return level && { ...item, level, title: `${member.name} · ${usageLabel}` }
}

export const OverviewAttentionSection: FC = () => {
    const [messageSession] = useState(readMessageSession)

    const members = useCurrentMembers()

    const items = ADMIN_ATTENTION_ITEMS.flatMap((item) => {
        if (item.target === 'member') {
            return getCurrentMemberItem(item, members) ?? []
        }

        const isDeletedMessage =
            item.target === 'message' && messageSession?.messages.every(({ id }) => item.href !== `${ADMIN_ROUTE.messages}/${id}`)

        return isDeletedMessage ? [] : item
    })

    return (
        <OverviewSection
            id='attention'
            title='확인할 일'
            emptyTitle='확인할 일이 없습니다'
            note={`${items.length}건`}
            hasSummaryNote
            foot={
                <>
                    <OverviewFootLink href={ADMIN_ROUTE.members} label='회원 목록' />
                    <OverviewFootLink href={ADMIN_ROUTE.messages} label='메시지 목록' />
                    <OverviewFootLink href={ADMIN_ROUTE.documents} label='문서 목록' />
                </>
            }
            skeletonCells={['w-9', OVERVIEW_ROW.skeletonTitleClassName, 'w-9', 'w-12']}>
            {items.map(({ id, level, title, target, href, elapsedLabel }) => (
                <li key={id} className={cn(ADMIN_ROW_CLASS.single, items.length < OVERVIEW_ROW.count && 'last:border-b')}>
                    <Link href={href} className={OVERVIEW_ROW.linkClassName}>
                        <Marker tone={level} label={ADMIN_ATTENTION_LEVEL_LABEL[level]} className='w-9 shrink-0' />
                        <span title={title} className={cn(OVERVIEW_ROW.titleClassName, 'font-medium')}>
                            {title}
                        </span>
                        <span className={cn(OVERVIEW_ROW.metaClassName, 'w-9')}>{ADMIN_ATTENTION_TARGET_LABEL[target]}</span>
                        <span className={cn(OVERVIEW_ROW.metaClassName, 'w-12 text-end')}>{elapsedLabel}</span>
                    </Link>
                </li>
            ))}
        </OverviewSection>
    )
}
