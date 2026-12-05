import type { ComponentProps, FC } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '../lib/cn'

export type NativeSelectProps = ComponentProps<'select'>

export const NativeSelect: FC<NativeSelectProps> = ({ className, children, ...props }) => (
    <div data-slot='native-select' className={cn('relative w-full', className)}>
        <select
            className='peer h-8 w-full appearance-none rounded-[var(--sp-radius-control)] border border-input bg-transparent ps-2.5 pe-7 text-xs text-foreground shadow-none transition-colors outline-none focus-visible:border-ring disabled:pointer-events-none disabled:opacity-40 aria-invalid:border-destructive aria-invalid:focus-visible:border-ring'
            {...props}>
            {children}
        </select>
        <ChevronDown className='pointer-events-none absolute inset-e-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground peer-disabled:opacity-40' />
    </div>
)
