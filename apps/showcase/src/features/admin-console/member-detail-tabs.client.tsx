'use client'

import type { FC, ReactNode } from 'react'
import { ADMIN_PANE_COUNT_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { useMemberDetail, type MemberDetailTab } from '@features/admin-console/member-detail-context.client'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@shared/ui/tabs'

type MemberDetailTabsProps = Record<MemberDetailTab, ReactNode>

export const MemberDetailTabs: FC<MemberDetailTabsProps> = ({ overview, requests, changes }) => {
    const { member, tab, tabTriggersRef, setTab } = useMemberDetail()

    const tabs: readonly { id: MemberDetailTab; label: string; count?: number; content: ReactNode }[] = [
        { id: 'overview', label: '개요', content: overview },
        { id: 'requests', label: '요청 기록', count: member.requests.length, content: requests },
        { id: 'changes', label: '변경 이력', count: member.changes.length, content: changes },
    ]

    const handleTabChange = (value: string) => {
        const nextTab = tabs.find(({ id }) => id === value)

        if (nextTab) {
            setTab(nextTab.id)
        }
    }

    return (
        <Tabs value={tab} onValueChange={handleTabChange} className='flex-1'>
            <TabsList aria-label='회원 상세 구역' className='shrink-0'>
                {tabs.map(({ id, label, count }) => (
                    <TabsTrigger
                        key={id}
                        ref={(element) => {
                            tabTriggersRef.current[id] = element
                        }}
                        value={id}>
                        {label}
                        {count !== undefined && <span className={ADMIN_PANE_COUNT_CLASS}>{count}</span>}
                    </TabsTrigger>
                ))}
            </TabsList>
            {tabs.map(({ id, content }) => (
                <TabsContent key={id} value={id} className='flex flex-1 flex-col data-[state=inactive]:hidden'>
                    {content}
                </TabsContent>
            ))}
        </Tabs>
    )
}
