'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, type FC, type ReactNode } from 'react'
import { FileText, LayoutDashboard, Mail, Users } from 'lucide-react'
import { ADMIN_NAV_ITEMS, ADMIN_OPERATOR, ADMIN_ROUTE } from '@entities/admin-console/admin-console.constant'
import { AdminMenuContext } from '@features/admin-console/admin-menu-context.client'
import { cn } from '@shared/lib/cn'
import { GoToTopRail } from '@shared/ui/go-to-top'
import { Kbd } from '@shared/ui/kbd'
import { Sidebar, SidebarNavItem } from '@shared/ui/sidebar'

const NAV_ICON_BY_ID = {
    overview: LayoutDashboard,
    members: Users,
    messages: Mail,
    documents: FileText,
} as const

const SIDEBAR_SHORTCUT_LABEL = 'Ctrl+B'
const SIDEBAR_SHORTCUT_COMPACT_LABEL = '^B'

const getCurrentState = (pathname: string, href: string) => {
    if (pathname === href) {
        return 'page'
    }

    return href !== ADMIN_ROUTE.overview && pathname.startsWith(`${href}/`) ? 'true' : undefined
}

type AdminShellProps = {
    children: ReactNode
}

export const AdminShell: FC<AdminShellProps> = ({ children }) => {
    const [isCollapsed, setIsCollapsed] = useState(false)
    const [isMobileOpen, setIsMobileOpen] = useState(false)

    const pathname = usePathname()
    const isRailCollapsed = isCollapsed && !isMobileOpen

    return (
        <AdminMenuContext value={{ openMenu: () => setIsMobileOpen(true) }}>
            <div
                data-slot='admin-shell'
                className='flex min-h-0 flex-1 md:h-[calc(100dvh-var(--sp-dim-header-height))] md:flex-none md:overflow-hidden'>
                <Sidebar
                    isCollapsed={isRailCollapsed}
                    onToggle={() => setIsCollapsed((prev) => !prev)}
                    isMobileOpen={isMobileOpen}
                    onMobileOpenChange={setIsMobileOpen}
                    hasKeyboardShortcut
                    brand='운영 관리'
                    footer={
                        <div
                            className={cn(
                                'flex w-full min-w-0 items-center gap-2 text-2xs text-muted-foreground',
                                isRailCollapsed ? 'justify-center' : 'justify-between px-3',
                            )}>
                            {!isRailCollapsed && (
                                <span className='min-w-0 truncate leading-normal'>
                                    {ADMIN_OPERATOR.name} · {ADMIN_OPERATOR.roleLabel}
                                </span>
                            )}
                            <Kbd title={isRailCollapsed ? SIDEBAR_SHORTCUT_LABEL : undefined} className='max-md:hidden'>
                                {isRailCollapsed ? SIDEBAR_SHORTCUT_COMPACT_LABEL : SIDEBAR_SHORTCUT_LABEL}
                            </Kbd>
                        </div>
                    }>
                    {ADMIN_NAV_ITEMS.map((item) => {
                        const Icon = NAV_ICON_BY_ID[item.id]
                        const currentState = getCurrentState(pathname, item.href)

                        return (
                            <SidebarNavItem
                                key={item.id}
                                asChild
                                isActive={currentState !== undefined}
                                aria-current={currentState}
                                isCollapsed={isRailCollapsed}
                                icon={<Icon />}
                                onClick={() => setIsMobileOpen(false)}>
                                <Link href={item.href}>{item.label}</Link>
                            </SidebarNavItem>
                        )
                    })}
                </Sidebar>

                <div className='flex min-w-0 flex-1 flex-col'>
                    <div className='flex min-w-0 flex-1 md:min-h-0'>{children}</div>
                    <GoToTopRail className='md:hidden' />
                </div>
            </div>
        </AdminMenuContext>
    )
}
