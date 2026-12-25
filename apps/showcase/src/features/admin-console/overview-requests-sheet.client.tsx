'use client'

import type { FC, ReactNode } from 'react'
import { OverviewFootLabel } from '@features/admin-console/overview-foot-label.client'
import { useOverviewStore } from '@features/admin-console/overview-store-context.client'
import { Button } from '@shared/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@shared/ui/sheet'
import { VirtualScroll } from '@shared/ui/virtual-scroll'

type OverviewRequestsSheetProps = {
    requestCount: number
    description: string
    children: ReactNode
}

export const OverviewRequestsSheet: FC<OverviewRequestsSheetProps> = ({ requestCount, description, children }) => {
    const { viewState } = useOverviewStore()

    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant='ghost' size='bar-sm' disabled={viewState !== 'ready'} className='flex-1 justify-between px-3 text-muted-foreground'>
                    <OverviewFootLabel label='요청 전체 보기' count={requestCount} />
                </Button>
            </SheetTrigger>
            <SheetContent className='w-120'>
                <SheetHeader className='ps-3'>
                    <SheetTitle>최근 요청</SheetTitle>
                    <SheetDescription className='tabular-nums'>{description}</SheetDescription>
                </SheetHeader>
                <VirtualScroll className='flex min-h-0 flex-1 flex-col' viewportClassName='min-h-0 flex-1'>
                    <ul className='border-b border-border'>{children}</ul>
                </VirtualScroll>
            </SheetContent>
        </Sheet>
    )
}
