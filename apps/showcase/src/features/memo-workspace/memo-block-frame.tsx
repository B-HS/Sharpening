import type { FC, ReactNode } from 'react'
import type { MemoBlock } from '@entities/memo/memo.type'
import { cn } from '@shared/lib/cn'
import { Checkbox } from '@shared/ui/checkbox'

type MemoBlockFrameProps = {
    block: MemoBlock
    onCheckedChange?: (isChecked: boolean) => void
    children: ReactNode
}

export const MemoBlockFrame: FC<MemoBlockFrameProps> = ({ block, onCheckedChange, children }) => {
    switch (block.kind) {
        case 'heading':
            return <div className='mt-3 flex border-b border-border pb-1.5 text-lg leading-snug font-semibold tracking-tight'>{children}</div>
        case 'check':
            return (
                <div className={cn('flex items-start gap-2 text-sm leading-6', block.isChecked && 'text-muted-foreground line-through')}>
                    <span className='flex h-6 items-center'>
                        <Checkbox
                            checked={block.isChecked ?? false}
                            disabled={onCheckedChange === undefined}
                            onCheckedChange={(next) => onCheckedChange?.(next === true)}
                            className='disabled:opacity-100'
                            aria-label={`${block.text === '' ? '빈 항목' : block.text} 끝냄`}
                        />
                    </span>
                    {children}
                </div>
            )
        case 'quote':
            return (
                <div className='flex border border-s-4 border-border bg-muted/30 px-3 py-2 text-xs leading-5 text-muted-foreground'>{children}</div>
            )
        case 'divider':
            return (
                <div className='flex h-6 items-center'>
                    <hr className='h-px flex-1 border-0 bg-border' />
                </div>
            )
        default:
            return <div className='flex text-sm leading-6'>{children}</div>
    }
}
