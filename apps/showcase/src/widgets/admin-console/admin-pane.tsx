import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import type { FC, ReactNode } from 'react'
import { AdminMenuButton } from '@features/admin-console/admin-menu-button.client'
import { cn } from '@shared/lib/cn'
import { Button } from '@shared/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@shared/ui/tooltip'
import { VirtualScroll } from '@shared/ui/virtual-scroll'

type AdminPaneProps = {
    label: string
    back?: {
        href: string
        label: string
        isBelowLgOnly?: boolean
    }
    title?: ReactNode
    actions?: ReactNode
    toolbar?: ReactNode
    bottomBar?: ReactNode
    className?: string
    children?: ReactNode
}

export const AdminPane: FC<AdminPaneProps> = ({ label, back, title, actions, toolbar, bottomBar, className, children }) => (
    <section
        aria-label={label}
        data-slot='admin-pane'
        className={cn(
            'relative flex min-w-0 flex-1 flex-col outline-none focus-visible:after:pointer-events-none focus-visible:after:absolute focus-visible:after:inset-0 focus-visible:after:z-10 focus-visible:after:border focus-visible:after:border-ring md:min-h-0',
            className,
        )}>
        <div data-slot='sub-bar' className='flex h-sub-bar shrink-0 items-stretch border-b border-border bg-background'>
            <AdminMenuButton />
            {back && (
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button asChild variant='ghost' size='bar-icon' className={cn('border-e border-border', back.isBelowLgOnly && 'lg:hidden')}>
                            <Link href={back.href} aria-label={back.label}>
                                <ArrowLeft className='size-4' />
                            </Link>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent>{back.label}</TooltipContent>
                </Tooltip>
            )}
            <div className='flex min-w-0 flex-1 items-center gap-2 px-3'>{title}</div>
            {actions && <div className='flex shrink-0 items-stretch'>{actions}</div>}
        </div>
        {toolbar}
        <VirtualScroll
            className='isolate flex flex-1 flex-col md:min-h-0'
            viewportClassName='relative flex flex-1 flex-col max-md:overflow-visible md:min-h-0'>
            <div data-slot='admin-pane-content' className='flex min-w-0 shrink-0 grow flex-col'>
                {children}
            </div>
        </VirtualScroll>
        {bottomBar}
    </section>
)
