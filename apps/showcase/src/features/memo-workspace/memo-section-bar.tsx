import type { FC, ReactNode } from 'react'

type MemoSectionBarProps = {
    title: string
    count?: number
    children?: ReactNode
}

export const MemoSectionBar: FC<MemoSectionBarProps> = ({ title, count, children }) => (
    <div className='flex h-9 shrink-0 items-center gap-2 border-b border-border bg-card px-3'>
        <h3 className='shrink-0 text-xs leading-normal font-semibold'>{title}</h3>
        {count !== undefined && <span className='font-mono text-2xs leading-none text-muted-foreground tabular-nums'>{count}</span>}
        {children}
    </div>
)
