import type { ComponentProps, FC, ReactNode } from 'react'
import { ExternalLink } from 'lucide-react'
import { cn } from '../lib/cn'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip'

export type LinkGroupItem = {
    id: string
    label: string
    href: string
    icon?: ReactNode
    isExternal?: boolean
}

export type LinkGroupProps = Omit<ComponentProps<'nav'>, 'children'> & {
    links: readonly LinkGroupItem[]
    variant?: 'bordered' | 'flush'
    showLabels?: boolean
}

const isExternalHref = (href: string) => href.startsWith('http://') || href.startsWith('https://')

export const LinkGroup: FC<LinkGroupProps> = ({ links, variant = 'bordered', showLabels = false, className, ...props }) => (
    <nav
        data-slot='link-group'
        data-variant={variant}
        aria-label='링크 모음'
        {...props}
        className={cn(
            'inline-flex items-stretch gap-0',
            variant === 'bordered' && 'border border-border bg-card',
            variant === 'flush' && 'h-full w-full',
            className,
        )}>
        {links.map((item) => {
            const isExternal = item.isExternal ?? isExternalHref(item.href)
            let sizeClass = 'size-8'
            if (variant === 'flush') {
                sizeClass = 'h-full flex-1 px-3'
            } else if (showLabels) {
                sizeClass = 'h-8 px-3'
            }

            const anchor = (
                <a
                    key={item.id}
                    href={item.href}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    aria-label={item.label}
                    className={cn(
                        'inline-flex items-center justify-center gap-1.5 border-e border-border text-xs leading-none font-medium text-muted-foreground transition-colors last:border-e-0 outline-none hover:bg-muted/60 hover:text-foreground focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring [&_svg]:block [&_svg]:size-3.5 [&_svg]:shrink-0',
                        sizeClass,
                    )}>
                    {item.icon ?? <ExternalLink />}
                    {showLabels && <span className='truncate leading-normal'>{item.label}</span>}
                </a>
            )

            if (showLabels) {
                return anchor
            }

            return (
                <Tooltip key={item.id}>
                    <TooltipTrigger asChild>{anchor}</TooltipTrigger>
                    <TooltipContent>{item.label}</TooltipContent>
                </Tooltip>
            )
        })}
    </nav>
)
