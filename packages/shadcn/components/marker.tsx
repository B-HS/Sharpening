import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'

const TONE_DOT = {
    neutral: 'bg-muted-foreground',
    signal: 'bg-signal',
    success: 'bg-success',
    warning: 'bg-warning',
    destructive: 'bg-destructive',
} as const

export type MarkerProps = ComponentProps<'span'> & {
    tone?: keyof typeof TONE_DOT
    label: string
}

export const Marker: FC<MarkerProps> = ({ className, tone = 'signal', label, ...props }) => (
    <span
        data-slot='marker'
        className={cn('inline-flex items-center gap-1.5 text-2xs leading-none font-medium text-foreground tabular-nums', className)}
        {...props}>
        <span className={cn('size-1.5 shrink-0 rounded-none', TONE_DOT[tone])} aria-hidden='true' />
        <span className='leading-none'>{label}</span>
    </span>
)
