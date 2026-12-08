'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Check, ChevronDown } from 'lucide-react'
import type { FC } from 'react'
import { SHOWCASE_LIST, SITE_NAV_ITEMS } from '@entities/showcase/showcase.constant'
import { cn } from '@shared/lib/cn'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@shared/ui/dropdown-menu'

const NAV_CELL_CLASS =
    'inline-flex h-full min-w-0 shrink-0 items-center gap-1.5 rounded-none border-e border-border px-2.5 text-2xs leading-none font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring sm:px-3 xl:w-bar-cell [&_svg]:block [&_svg]:shrink-0'
const NAV_CELL_ACTIVE_CLASS = 'bg-foreground text-background'
const NAV_CELL_HIDDEN_BELOW_SM_CLASS = 'hidden sm:inline-flex'
const NAV_CELL_IDLE_CLASS =
    'text-muted-foreground hover:bg-muted/60 hover:text-foreground data-[state=open]:bg-muted/60 data-[state=open]:text-foreground'

const getCurrentState = (pathname: string, href: string) => {
    if (pathname === href) {
        return 'page'
    }

    return pathname.startsWith(`${href}/`) ? 'true' : undefined
}

export const SiteNav: FC = () => {
    const pathname = usePathname()

    const activeShowcase = SHOWCASE_LIST.find((showcase) => getCurrentState(pathname, showcase.route) !== undefined)

    return (
        <nav aria-label='사이트 메뉴' className='flex h-full min-w-0 items-stretch'>
            {SITE_NAV_ITEMS.map((item) => {
                const currentState = getCurrentState(pathname, item.href)
                const cellStateClass = currentState ? NAV_CELL_ACTIVE_CLASS : NAV_CELL_IDLE_CLASS

                if (item.kind === 'link') {
                    return (
                        <Link
                            key={item.id}
                            href={item.href}
                            aria-current={currentState}
                            className={cn(NAV_CELL_CLASS, cellStateClass, item.isHiddenBelowSm && NAV_CELL_HIDDEN_BELOW_SM_CLASS)}>
                            {item.label}
                        </Link>
                    )
                }

                return (
                    <DropdownMenu key={item.id}>
                        <DropdownMenuTrigger aria-current={currentState} className={cn(NAV_CELL_CLASS, 'xl:justify-between', cellStateClass)}>
                            <span className='inline-flex min-w-0 items-center gap-1.5 leading-none'>
                                <span>{item.label}</span>
                                {activeShowcase ? (
                                    <span className='hidden min-w-0 items-center gap-1.5 leading-none opacity-75 md:inline-flex'>
                                        <span aria-hidden='true'>·</span>
                                        <span className='font-mono tabular-nums'>{activeShowcase.index}</span>
                                        <span className='truncate leading-normal'>{activeShowcase.navLabel}</span>
                                    </span>
                                ) : null}
                            </span>
                            <ChevronDown aria-hidden='true' className='size-3 opacity-75' />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align='start' className='w-bar-cell'>
                            <DropdownMenuLabel>{item.label}</DropdownMenuLabel>
                            {SHOWCASE_LIST.map((showcase) => {
                                const isCurrentShowcase = activeShowcase?.id === showcase.id

                                return (
                                    <DropdownMenuItem key={showcase.id} asChild>
                                        <Link href={showcase.route} aria-current={isCurrentShowcase ? 'page' : undefined}>
                                            <span className='font-mono text-2xs text-muted-foreground tabular-nums'>{showcase.index}</span>
                                            <span className='min-w-0 truncate leading-normal'>{showcase.navLabel}</span>
                                            {isCurrentShowcase ? <Check aria-hidden='true' className='ms-auto' /> : null}
                                        </Link>
                                    </DropdownMenuItem>
                                )
                            })}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                                <Link href={item.href} aria-current={pathname === item.href ? 'page' : undefined}>
                                    전체 보기
                                    {pathname === item.href ? <Check aria-hidden='true' className='ms-auto' /> : null}
                                </Link>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                )
            })}
        </nav>
    )
}
