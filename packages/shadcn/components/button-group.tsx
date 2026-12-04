import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'

export type ButtonGroupProps = ComponentProps<'div'> & {
    orientation?: 'horizontal' | 'vertical'
    variant?: 'default' | 'flush'
}

export const ButtonGroup: FC<ButtonGroupProps> = ({ className, orientation = 'horizontal', variant = 'default', ...props }) => (
    <div
        role='group'
        data-slot='button-group'
        data-orientation={orientation}
        data-variant={variant}
        className={cn(
            'inline-flex items-stretch overflow-hidden [&>[data-slot=button]]:rounded-none [&>[data-slot=button]]:focus-visible:border-border [&>[data-slot=button]]:focus-visible:ring-1 [&>[data-slot=button]]:focus-visible:ring-ring [&>[data-slot=button]]:focus-visible:ring-inset',
            variant === 'flush'
                ? 'h-full flex-row rounded-none border-0 border-s border-border [&>[data-slot=button]]:h-full [&>[data-slot=button]]:border-0 [&>[data-slot=button]]:border-e [&>[data-slot=button]]:border-border [&>[data-slot=button]:last-child]:border-e-0'
                : orientation === 'horizontal'
                  ? 'h-8 flex-row rounded-[var(--sp-radius-control)] border border-border has-[>[data-size$=lg]]:h-9 has-[>[data-size$=sm]]:h-7 has-[>[data-size$=xs]]:h-6 [&>[data-slot=button]]:h-full [&>[data-slot=button]]:border-0 [&>[data-slot=button]]:border-e [&>[data-slot=button]]:border-border [&>[data-slot=button]:last-child]:border-e-0'
                  : 'flex-col rounded-[var(--sp-radius-control)] border border-border [&>[data-slot=button]]:border-0 [&>[data-slot=button]]:border-b [&>[data-slot=button]]:border-border [&>[data-slot=button]:last-child]:border-b-0',
            className,
        )}
        {...props}
    />
)
