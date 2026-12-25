import type { FC, ReactNode } from 'react'

type AdminBottomBarProps = {
    status?: ReactNode
    actions?: ReactNode
}

export const AdminBottomBar: FC<AdminBottomBarProps> = ({ status, actions }) => (
    <div data-slot='bottom-bar' className='flex h-sub-bar shrink-0 items-stretch border-t border-border bg-background'>
        <div className='flex min-w-0 flex-1 items-center px-3 text-2xs text-muted-foreground tabular-nums'>
            <div className='min-w-0 truncate leading-normal'>{status}</div>
        </div>
        {actions && <div className='flex shrink-0 items-stretch'>{actions}</div>}
    </div>
)
