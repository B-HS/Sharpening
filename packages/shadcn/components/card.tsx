import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'

export type CardProps = ComponentProps<'div'>

export const Card: FC<CardProps> = ({ className, ...props }) => (
    <div
        data-slot='card'
        className={cn('flex flex-col rounded-none border border-border bg-card text-card-foreground shadow-none', className)}
        {...props}
    />
)

export const CardHeader: FC<ComponentProps<'div'>> = ({ className, ...props }) => (
    <div data-slot='card-header' className={cn('flex flex-col gap-1 border-b border-border p-3', className)} {...props} />
)

export const CardTitle: FC<ComponentProps<'h3'>> = ({ className, ...props }) => (
    <h3 data-slot='card-title' className={cn('text-sm leading-snug font-semibold tracking-tight text-foreground', className)} {...props} />
)

export const CardDescription: FC<ComponentProps<'p'>> = ({ className, ...props }) => (
    <p data-slot='card-description' className={cn('text-xs text-muted-foreground', className)} {...props} />
)

export const CardAction: FC<ComponentProps<'div'>> = ({ className, ...props }) => (
    <div data-slot='card-action' className={cn('ms-auto flex items-center gap-1', className)} {...props} />
)

export const CardContent: FC<ComponentProps<'div'>> = ({ className, ...props }) => (
    <div data-slot='card-content' className={cn('p-3', className)} {...props} />
)

export const CardFooter: FC<ComponentProps<'div'>> = ({ className, ...props }) => (
    <div data-slot='card-footer' className={cn('flex items-center gap-2 border-t border-border bg-muted/35 p-3', className)} {...props} />
)
