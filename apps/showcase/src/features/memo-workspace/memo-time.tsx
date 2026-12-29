import type { FC } from 'react'

type MemoTimeProps = {
    label: string
}

export const MemoTime: FC<MemoTimeProps> = ({ label }) => (
    <span className='shrink-0 font-mono text-2xs leading-normal text-muted-foreground tabular-nums'>{label}</span>
)
