'use client'

import Link from 'next/link'
import type { FC, FocusEvent, ReactNode } from 'react'
import { ADMIN_ROUTE } from '@entities/admin-console/admin-console.constant'
import type { AdminMember } from '@entities/admin-console/admin-console.type'
import { rememberNeighborMove } from '@features/admin-console/member-detail-store.client'
import { Button } from '@shared/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@shared/ui/tooltip'

const keepTooltipForKeyboard = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.matches(':focus-visible')) {
        event.preventDefault()
    }
}

type MemberDetailNeighborCellProps = {
    neighbor: Pick<AdminMember, 'id' | 'name'> | undefined
    rel: 'prev' | 'next'
    label: string
    children: ReactNode
}

export const MemberDetailNeighborCell: FC<MemberDetailNeighborCellProps> = ({ neighbor, rel, label, children }) => {
    if (!neighbor) {
        return (
            <Button type='button' variant='ghost' size='bar-icon' disabled aria-label={label} className='w-full'>
                {children}
            </Button>
        )
    }

    const href = `${ADMIN_ROUTE.members}/${neighbor.id}`

    return (
        <Tooltip>
            <TooltipTrigger asChild onFocus={keepTooltipForKeyboard}>
                <Button asChild variant='ghost' size='bar-icon' className='w-full'>
                    <Link href={href} rel={rel} aria-label={`${label}: ${neighbor.name}`} onNavigate={() => rememberNeighborMove({ href, rel })}>
                        {children}
                    </Link>
                </Button>
            </TooltipTrigger>
            <TooltipContent>
                {label}: {neighbor.name}
            </TooltipContent>
        </Tooltip>
    )
}
