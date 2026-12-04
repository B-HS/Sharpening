import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'
import { Label } from './label'

export const FieldSet: FC<ComponentProps<'fieldset'>> = ({ className, ...props }) => (
    <fieldset data-slot='field-set' className={cn('flex flex-col gap-3', className)} {...props} />
)

export const FieldLegend: FC<ComponentProps<'legend'>> = ({ className, ...props }) => (
    <legend data-slot='field-legend' className={cn('mb-3 text-xs font-semibold text-foreground', className)} {...props} />
)

export const FieldGroup: FC<ComponentProps<'div'>> = ({ className, ...props }) => (
    <div data-slot='field-group' className={cn('flex flex-col gap-4', className)} {...props} />
)

export type FieldProps = ComponentProps<'div'>

export const Field: FC<FieldProps> = ({ className, ...props }) => (
    <div role='group' data-slot='field' className={cn('flex flex-col gap-1.5', className)} {...props} />
)

export const FieldLabel: FC<ComponentProps<typeof Label>> = ({ className, ...props }) => (
    <Label data-slot='field-label' className={cn('data-[invalid=true]:text-destructive', className)} {...props} />
)

export type FieldDescriptionProps = ComponentProps<'p'>

export const FieldDescription: FC<FieldDescriptionProps> = ({ className, ...props }) => (
    <p data-slot='field-description' className={cn('text-2xs leading-relaxed text-muted-foreground', className)} {...props} />
)

export type FieldErrorProps = ComponentProps<'p'> & {
    errors?: readonly ({ message?: string } | undefined)[]
}

export const FieldError: FC<FieldErrorProps> = ({ className, children, errors, ...props }) => {
    const firstMessage = errors?.find((entry) => Boolean(entry?.message))?.message
    const content = children ?? firstMessage

    if (!content) {
        return null
    }

    return (
        <p role='alert' data-slot='field-error' className={cn('text-2xs font-medium text-destructive', className)} {...props}>
            {content}
        </p>
    )
}
