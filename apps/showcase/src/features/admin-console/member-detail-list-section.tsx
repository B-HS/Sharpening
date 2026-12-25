import type { FC, ReactNode } from 'react'
import { ADMIN_FOOT_BAR_CLASS, ADMIN_HEAD_BAR_CLASS, ADMIN_PANE_COUNT_CLASS } from '@entities/admin-console/admin-console-layout.constant'

type MemberDetailListSectionProps = {
    headingId: string
    title: string
    count: number
    footStatus?: string
    footAction?: ReactNode
    children: ReactNode
}

export const MemberDetailListSection: FC<MemberDetailListSectionProps> = ({ headingId, title, count, footStatus, footAction, children }) => (
    <section aria-labelledby={headingId} className='@container flex min-w-0 flex-col justify-between bg-card'>
        <div>
            <div className={ADMIN_HEAD_BAR_CLASS}>
                <div className='flex min-w-0 items-center gap-2 px-3'>
                    <h2 id={headingId} className='truncate text-xs leading-normal font-semibold text-foreground'>
                        {title}
                    </h2>
                    <span className={ADMIN_PANE_COUNT_CLASS}>{count}</span>
                </div>
            </div>
            {children}
        </div>
        <div className={ADMIN_FOOT_BAR_CLASS}>
            {footStatus && (
                <div className='flex min-w-0 items-center px-3 text-2xs text-muted-foreground tabular-nums'>
                    <span className='truncate leading-normal'>{footStatus}</span>
                </div>
            )}
            {footAction}
        </div>
    </section>
)
