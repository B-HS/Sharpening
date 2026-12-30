import type { ComponentProps, FC } from 'react'
import { TextareaScrollbar } from '../internal/textarea-scrollbar.client'
import { cn } from '../lib/cn'

export type TextareaProps = ComponentProps<'textarea'>

export const Textarea: FC<TextareaProps> = ({ className, ...props }) => (
    <>
        <TextareaScrollbar />
        <textarea
            data-slot='textarea'
            className={cn(
                'supports-[anchor-name:--a]:[scrollbar-width:none] supports-[anchor-name:--a]:[&::-webkit-scrollbar]:hidden',
                'min-h-20 w-full min-w-0 rounded-[var(--sp-radius-control)] border border-input bg-transparent px-2.5 py-2 text-xs text-foreground shadow-none transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-40 aria-invalid:border-destructive aria-invalid:focus-visible:border-ring',
                className,
            )}
            {...props}
        />
    </>
)
