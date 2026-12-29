import { Minus, Plus } from 'lucide-react'
import type { FC } from 'react'
import type { MemoDiffRow as MemoDiffRowEntry } from '@entities/memo/memo-diff'
import { MemoBlockView } from '@features/memo-workspace/memo-block-view'
import { cn } from '@shared/lib/cn'

const DIFF_STYLE = {
    same: { label: null, Icon: null, className: 'border-transparent' },
    added: { label: '더한 줄', Icon: Plus, className: 'border-success bg-success/15' },
    removed: { label: '지운 줄', Icon: Minus, className: 'border-destructive bg-destructive/15 line-through' },
} as const

type MemoDiffRowProps = {
    row: MemoDiffRowEntry
}

export const MemoDiffRow: FC<MemoDiffRowProps> = ({ row }) => {
    const { label, Icon, className } = DIFF_STYLE[row.kind]

    return (
        <li data-slot='memo-diff-row' data-kind={row.kind} className={cn('flex items-start gap-2 border-s-4 py-1 pe-3 ps-2', className)}>
            <span className='flex h-6 w-3.5 shrink-0 items-center'>
                {Icon && <Icon aria-hidden='true' className='block size-3.5' />}
                {label && <span className='sr-only'>{label}</span>}
            </span>
            <div className='min-w-0 flex-1'>
                <MemoBlockView block={row.block} />
            </div>
        </li>
    )
}
