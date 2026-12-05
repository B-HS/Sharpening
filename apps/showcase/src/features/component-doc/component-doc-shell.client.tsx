'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, type ComponentProps, type FC, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Menu } from 'lucide-react'
import { ComponentDocNav } from '@features/component-doc/component-doc-nav.client'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@shared/ui/breadcrumb'
import { Button } from '@shared/ui/button'
import { GoToTopRail } from '@shared/ui/go-to-top'
import { Sidebar } from '@shared/ui/sidebar'
import { Tooltip, TooltipContent, TooltipTrigger } from '@shared/ui/tooltip'

const COMPONENTS_ROUTE = '/components'
const SECTION_LABEL = '컴포넌트'

type ComponentDocShellProps = {
    groups: ComponentProps<typeof ComponentDocNav>['groups']
    children: ReactNode
}

export const ComponentDocShell: FC<ComponentDocShellProps> = ({ groups, children }) => {
    const [isMobileOpen, setIsMobileOpen] = useState(false)

    const pathname = usePathname()
    const entries = groups.flatMap((group) => group.items.map((item) => ({ ...item, category: group })))
    const currentIndex = entries.findIndex((entry) => pathname === `${COMPONENTS_ROUTE}/${entry.slug}`)
    const current = currentIndex >= 0 ? entries.at(currentIndex) : undefined
    const pagerCells = [
        { id: 'previous', label: '이전 컴포넌트', target: currentIndex > 0 ? entries.at(currentIndex - 1) : undefined, Icon: ChevronLeft },
        { id: 'next', label: '다음 컴포넌트', target: entries.at(currentIndex + 1), Icon: ChevronRight },
    ] as const

    return (
        <div data-slot='component-doc-shell' className='flex min-h-0 flex-1'>
            <Sidebar
                isMobileOpen={isMobileOpen}
                onMobileOpenChange={setIsMobileOpen}
                brand={
                    <span className='flex items-baseline gap-2 ps-1.5'>
                        <span>{SECTION_LABEL}</span>{' '}
                        <span className='font-mono text-2xs font-normal text-muted-foreground tabular-nums'>{entries.length}</span>
                    </span>
                }
                className='md:sticky md:top-header md:h-[calc(100dvh-var(--sp-dim-header-height))] md:self-start'>
                <ComponentDocNav groups={groups} currentSlug={current?.slug} onNavigate={() => setIsMobileOpen(false)} />
            </Sidebar>

            <div className='flex min-w-0 flex-1 flex-col'>
                <div
                    data-slot='sub-bar'
                    data-sticky-chrome='sub-bar'
                    className='flex h-sub-bar shrink-0 items-stretch justify-between border-b border-border bg-card md:sticky md:top-header md:z-20'>
                    <div className='flex min-w-0 items-stretch'>
                        <Button
                            variant='ghost'
                            size='bar-icon'
                            aria-label='컴포넌트 목록 열기'
                            onClick={() => setIsMobileOpen(true)}
                            className='border-e border-border md:hidden'>
                            <Menu className='size-4' />
                        </Button>
                        <Breadcrumb className='flex min-w-0 items-center px-3 md:px-3.5'>
                            <BreadcrumbList className='min-w-0 flex-nowrap whitespace-nowrap'>
                                <BreadcrumbItem className='hidden sm:inline-flex'>
                                    <BreadcrumbLink asChild>
                                        <Link href='/'>Sharpening</Link>
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator className='hidden sm:inline-flex' />
                                <BreadcrumbItem>
                                    {current ? (
                                        <BreadcrumbLink asChild>
                                            <Link href={COMPONENTS_ROUTE}>{SECTION_LABEL}</Link>
                                        </BreadcrumbLink>
                                    ) : (
                                        <BreadcrumbPage>{SECTION_LABEL}</BreadcrumbPage>
                                    )}
                                </BreadcrumbItem>
                                {current && (
                                    <>
                                        <BreadcrumbSeparator className='hidden lg:inline-flex' />
                                        <BreadcrumbItem className='hidden lg:inline-flex'>
                                            <BreadcrumbLink asChild>
                                                <Link href={`${COMPONENTS_ROUTE}#${current.category.id}`}>{current.category.title}</Link>
                                            </BreadcrumbLink>
                                        </BreadcrumbItem>
                                        <BreadcrumbSeparator />
                                        <BreadcrumbItem className='min-w-0'>
                                            <BreadcrumbPage className='truncate leading-normal'>{current.name}</BreadcrumbPage>
                                        </BreadcrumbItem>
                                    </>
                                )}
                            </BreadcrumbList>
                        </Breadcrumb>
                    </div>

                    <div className='flex shrink-0 items-stretch'>
                        <p
                            data-slot='component-doc-position'
                            className='hidden items-center gap-1 border-s border-border px-3 font-mono text-2xs leading-none text-muted-foreground tabular-nums sm:flex'>
                            <span className={current ? 'text-foreground' : undefined}>{current ? currentIndex + 1 : entries.length}</span>{' '}
                            {current && <span>/ {entries.length}</span>}
                        </p>
                        {pagerCells.map(({ id, label, target, Icon }) =>
                            target ? (
                                <Tooltip key={id}>
                                    <TooltipTrigger asChild>
                                        <Button asChild variant='ghost' size='bar-icon' className='border-s border-border'>
                                            <Link href={`${COMPONENTS_ROUTE}/${target.slug}`} aria-label={`${label}: ${target.name}`}>
                                                <Icon className='size-4' />
                                            </Link>
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        {label} · {target.name}
                                    </TooltipContent>
                                </Tooltip>
                            ) : (
                                <Button key={id} variant='ghost' size='bar-icon' aria-label={label} disabled className='border-s border-border'>
                                    <Icon className='size-4' />
                                </Button>
                            ),
                        )}
                    </div>
                </div>
                {children}
                <GoToTopRail />
            </div>
        </div>
    )
}
