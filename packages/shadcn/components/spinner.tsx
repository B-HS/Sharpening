import type { ComponentProps, FC } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '../lib/cn'

export type SpinnerProps = ComponentProps<'svg'> & {
    label?: string
}

export const Spinner: FC<SpinnerProps> = ({ className, label = '불러오는 중', ...props }) => (
    <Loader2 role='status' aria-label={label} data-slot='spinner' className={cn('size-4 animate-spin text-muted-foreground', className)} {...props} />
)
