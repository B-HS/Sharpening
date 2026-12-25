'use client'

import Link from 'next/link'
import type { FC } from 'react'
import { OverviewFootLabel } from '@features/admin-console/overview-foot-label.client'
import { Button } from '@shared/ui/button'

type OverviewFootLinkProps = {
    href: string
    label: string
    count?: number
    onClick?: () => void
}

export const OverviewFootLink: FC<OverviewFootLinkProps> = ({ href, label, count, onClick }) => (
    <Button
        asChild
        variant='ghost'
        size='bar-sm'
        className='min-w-0 flex-1 justify-between border-e border-border px-3 text-muted-foreground last:border-e-0'>
        <Link href={href} onClick={onClick}>
            <OverviewFootLabel label={label} count={count} />
        </Link>
    </Button>
)
