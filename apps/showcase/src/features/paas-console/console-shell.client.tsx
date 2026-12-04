'use client'

import { useState, type FC, type ReactNode } from 'react'
import { Activity, Database, Menu, Server, Terminal } from 'lucide-react'
import { cn } from '@shared/lib/cn'
import { Button } from '@shared/ui/button'
import { GoToTopRail } from '@shared/ui/go-to-top'
import { Kbd } from '@shared/ui/kbd'
import { Sidebar, SidebarNavItem } from '@shared/ui/sidebar'

const SECTIONS = [
    { id: 'overview', label: '관측 개요', href: '#overview', icon: Activity },
    { id: 'deployments', label: '배포 목록', href: '#deployments', icon: Server },
    { id: 'quota', label: '리소스 할당', href: '#quota', icon: Database },
    { id: 'logs', label: '보관 정책', href: '#logs', icon: Terminal },
] as const

const SIDEBAR_SHORTCUT_LABEL = 'Ctrl+B'
const SIDEBAR_SHORTCUT_COMPACT_LABEL = '^B'

type ConsoleShellProps = {
    headerTitleSlot: ReactNode
    headerActionsSlot: ReactNode
    children: ReactNode
}

export const ConsoleShell: FC<ConsoleShellProps> = ({ headerTitleSlot, headerActionsSlot, children }) => {
    const [isCollapsed, setIsCollapsed] = useState(false)
    const [isMobileOpen, setIsMobileOpen] = useState(false)
    const [activeSectionId, setActiveSectionId] = useState<string>('overview')

    return (
        <div className='flex min-h-0 flex-1'>
            <Sidebar
                isCollapsed={isCollapsed}
                onToggle={() => setIsCollapsed((prev) => !prev)}
                isMobileOpen={isMobileOpen}
                onMobileOpenChange={setIsMobileOpen}
                hasKeyboardShortcut
                brand='EDGE CLOUD'
                footer={
                    <div
                        className={cn(
                            'flex w-full items-center text-2xs text-muted-foreground',
                            isCollapsed ? 'justify-center' : 'justify-between px-3',
                        )}>
                        {!isCollapsed && <span className='font-mono'>prod-seoul-01</span>}
                        <Kbd title={isCollapsed ? SIDEBAR_SHORTCUT_LABEL : undefined}>
                            {isCollapsed ? SIDEBAR_SHORTCUT_COMPACT_LABEL : SIDEBAR_SHORTCUT_LABEL}
                        </Kbd>
                    </div>
                }>
                {SECTIONS.map((section) => {
                    const Icon = section.icon
                    return (
                        <SidebarNavItem
                            key={section.id}
                            href={section.href}
                            isActive={activeSectionId === section.id}
                            isCollapsed={isCollapsed}
                            icon={<Icon />}
                            onClick={() => {
                                setActiveSectionId(section.id)
                                setIsMobileOpen(false)
                            }}>
                            {section.label}
                        </SidebarNavItem>
                    )
                })}
            </Sidebar>

            <div className='flex min-w-0 flex-1 flex-col'>
                <div
                    data-slot='sub-bar'
                    className='flex h-sub-bar shrink-0 items-stretch justify-between gap-2 border-b border-border bg-background pr-0 pl-0 md:pl-3'>
                    <div className='flex min-w-0 items-stretch gap-2'>
                        <Button
                            variant='ghost'
                            size='bar-icon'
                            aria-label='모바일 사이드바 열기'
                            onClick={() => setIsMobileOpen(true)}
                            className='border-r border-border md:hidden'>
                            <Menu className='size-4' />
                        </Button>
                        <div className='flex min-w-0 items-center pl-1 md:pl-0'>{headerTitleSlot}</div>
                    </div>
                    {headerActionsSlot}
                </div>
                {children}
                <GoToTopRail />
            </div>
        </div>
    )
}
