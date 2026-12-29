import type { FC, ReactNode } from 'react'
import { cn } from '@shared/lib/cn'
import { VirtualScroll } from '@shared/ui/virtual-scroll'

type MemoPaneProps = {
    label: string
    lead?: ReactNode
    title?: ReactNode
    actions?: ReactNode
    toolbar?: ReactNode
    status?: ReactNode
    bottomActions?: ReactNode
    phoneBar?: ReactNode
    children: ReactNode
}

export const MemoPane: FC<MemoPaneProps> = ({ label, lead, title, actions, toolbar, status, bottomActions, phoneBar, children }) => (
    <section aria-label={label} data-slot='memo-pane' className='flex min-w-0 flex-1 flex-col bg-background md:min-h-0'>
        <div data-slot='sub-bar' className='flex h-sub-bar shrink-0 items-stretch border-b border-border'>
            {lead}
            <div className='flex min-w-0 flex-1 items-center gap-2 px-3'>{title}</div>
            {actions && <div className='flex shrink-0 items-stretch'>{actions}</div>}
        </div>
        {toolbar}
        <VirtualScroll
            className='isolate flex flex-1 flex-col md:min-h-0'
            viewportClassName='relative flex flex-1 flex-col max-md:overflow-visible md:min-h-0'>
            <div className='flex min-w-0 shrink-0 grow flex-col'>{children}</div>
        </VirtualScroll>
        <div
            data-slot='bottom-bar'
            className={cn('flex h-sub-bar shrink-0 items-stretch border-t border-border', phoneBar !== undefined && 'max-md:hidden')}>
            <div className='flex min-w-0 flex-1 items-center px-3 text-2xs text-muted-foreground tabular-nums'>
                <div className='min-w-0 truncate leading-normal'>{status}</div>
            </div>
            {bottomActions && <div className='flex shrink-0 items-stretch'>{bottomActions}</div>}
        </div>
        {phoneBar}
    </section>
)
