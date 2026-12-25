'use client'

import type { FC, ReactNode } from 'react'
import { useAdminMediaQuery } from '@features/admin-console/admin-media-query.client'

const SIDE_BY_SIDE_QUERY = '(min-width: 64rem)'

type MemberDetailOverviewProps = {
    permission: ReactNode
    lists: ReactNode
    properties: ReactNode
}

export const MemberDetailOverview: FC<MemberDetailOverviewProps> = ({ permission, lists, properties }) => {
    const isSideBySide = useAdminMediaQuery(SIDE_BY_SIDE_QUERY, true)

    const permissionArea = (
        <div key='permission' className='min-w-0 max-lg:order-last'>
            {permission}
        </div>
    )

    return (
        <div className='flex flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:grid-rows-[auto_1fr]'>
            {isSideBySide && permissionArea}
            <div key='lists' className='min-w-0'>
                {lists}
            </div>
            <aside
                key='properties'
                aria-label='회원 속성'
                className='lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:w-context-panel lg:border-s lg:border-border'>
                {properties}
            </aside>
            {!isSideBySide && permissionArea}
        </div>
    )
}
