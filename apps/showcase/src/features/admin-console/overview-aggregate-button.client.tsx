'use client'

import { RefreshCw } from 'lucide-react'
import type { FC } from 'react'
import { useOverviewStore } from '@features/admin-console/overview-store-context.client'
import { cn } from '@shared/lib/cn'
import { Button } from '@shared/ui/button'

export const OverviewAggregateButton: FC = () => {
    const { isAggregating, runAggregation } = useOverviewStore()

    return (
        <div className='flex border-s border-border'>
            <Button variant='ghost' size='bar' aria-disabled={isAggregating} onClick={runAggregation} className='aria-disabled:opacity-40'>
                <RefreshCw className={cn(isAggregating && 'animate-spin motion-reduce:animate-none')} />새 집계 실행
            </Button>
        </div>
    )
}
