import type { ComponentProps, FC, ReactNode } from 'react'
import { cn } from '../lib/cn'

export type EmptyProps = ComponentProps<'div'> & {
    title: string
    description?: string
    icon?: ReactNode
    action?: ReactNode
    hasReticle?: boolean
    reticle?: boolean
}

export const Empty: FC<EmptyProps> = ({ className, title, description, icon, action, hasReticle, reticle = false, ...props }) => {
    const shouldShowReticle = hasReticle ?? reticle

    return (
        <div
            data-slot='empty'
            className={cn('flex min-h-44 flex-col items-center justify-center gap-2.5 bg-card p-6 text-center text-balance', className)}
            {...props}>
            {icon && (
                <div className={cn('grid size-14 place-items-center text-muted-foreground', shouldShowReticle && 'sp-reticle size-20 text-signal')}>
                    {icon}
                </div>
            )}
            <p className='text-sm font-semibold text-foreground'>{title}</p>
            {description && <p className='max-w-xs text-xs leading-relaxed text-muted-foreground'>{description}</p>}
            {action && <div className='mt-1'>{action}</div>}
        </div>
    )
}
