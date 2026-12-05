'use client'

import { ChevronDown } from 'lucide-react'
import { Accordion as RadixAccordion } from 'radix-ui'
import type { ComponentProps, FC } from 'react'
import { cn } from '../lib/cn'

export const Accordion: FC<ComponentProps<typeof RadixAccordion.Root>> = (props) => <RadixAccordion.Root data-slot='accordion' {...props} />

export const AccordionItem: FC<ComponentProps<typeof RadixAccordion.Item>> = ({ className, ...props }) => (
    <RadixAccordion.Item data-slot='accordion-item' className={cn('border-b border-border last:border-b-0', className)} {...props} />
)

export const AccordionTrigger: FC<ComponentProps<typeof RadixAccordion.Trigger>> = ({ className, children, ...props }) => (
    <RadixAccordion.Header className='flex'>
        <RadixAccordion.Trigger
            data-slot='accordion-trigger'
            className={cn(
                'flex flex-1 items-center justify-between py-2.5 text-start text-xs font-medium text-foreground transition-colors outline-none hover:bg-muted/40 focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40 [&[data-state=open]>svg]:rotate-180',
                className,
            )}
            {...props}>
            {children}
            <ChevronDown className='size-3.5 shrink-0 text-muted-foreground transition-transform duration-180' />
        </RadixAccordion.Trigger>
    </RadixAccordion.Header>
)

export const AccordionContent: FC<ComponentProps<typeof RadixAccordion.Content>> = ({ className, children, ...props }) => (
    <RadixAccordion.Content
        data-slot='accordion-content'
        className='overflow-hidden text-xs text-muted-foreground data-[state=closed]:animate-sp-accordion-up data-[state=open]:animate-sp-accordion-down'
        {...props}>
        <div className={cn('pb-3 leading-relaxed', className)}>{children}</div>
    </RadixAccordion.Content>
)
