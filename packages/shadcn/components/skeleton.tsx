import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'

export type SkeletonProps = ComponentProps<'div'>

export const Skeleton: FC<SkeletonProps> = ({ className, ...props }) => (
    <div data-slot='skeleton' className={cn('animate-pulse rounded-none bg-muted', className)} {...props} />
)
