import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type { ComponentPropsWithoutRef, ElementType, FC } from 'react'
import { cn } from '../lib/cn'

export const typographyVariants = cva('text-foreground', {
    variants: {
        variant: {
            display: 'text-2xl leading-tight font-semibold tracking-tight sm:text-3xl',
            h1: 'text-lg leading-tight font-semibold tracking-tight',
            h2: 'text-base leading-snug font-semibold tracking-tight',
            h3: 'text-sm leading-snug font-semibold',
            metric: 'text-2xl leading-8 font-semibold tracking-tight tabular-nums',
            submetric: 'text-xl leading-7 font-semibold tracking-tight tabular-nums',
            body: 'text-xs leading-relaxed font-normal',
            doc: 'text-sm leading-6 font-normal break-keep',
            muted: 'text-xs text-muted-foreground',
            micro: 'text-2xs font-medium tracking-[0.025em] text-muted-foreground uppercase',
            eyebrow: 'text-3xs font-medium tracking-[0.16em] text-muted-foreground uppercase',
            code: 'rounded-[var(--sp-radius-control)] border border-border bg-muted px-1 py-0.5 font-mono text-2xs',
        },
    },
    defaultVariants: {
        variant: 'body',
    },
})

type TypographyVariant = NonNullable<VariantProps<typeof typographyVariants>['variant']>

const DEFAULT_TAG_BY_VARIANT: Record<TypographyVariant, ElementType> = {
    display: 'h1',
    h1: 'h1',
    h2: 'h2',
    h3: 'h3',
    metric: 'p',
    submetric: 'p',
    body: 'p',
    doc: 'p',
    muted: 'p',
    micro: 'p',
    eyebrow: 'p',
    code: 'code',
}

export type TypographyProps = ComponentPropsWithoutRef<'p'> &
    VariantProps<typeof typographyVariants> & {
        asChild?: boolean
    }

export const Typography: FC<TypographyProps> = ({ className, variant = 'body', asChild = false, ...props }) => {
    const resolvedVariant: TypographyVariant = variant ?? 'body'
    const Comp = asChild ? Slot.Root : DEFAULT_TAG_BY_VARIANT[resolvedVariant]

    return (
        <Comp
            data-slot='typography'
            data-variant={resolvedVariant}
            className={cn(typographyVariants({ variant: resolvedVariant }), className)}
            {...props}
        />
    )
}
