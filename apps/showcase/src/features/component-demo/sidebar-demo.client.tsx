'use client'

import { useState, type FC, type MouseEvent } from 'react'
import Link from 'next/link'
import { Activity, FileText, Menu, Rocket, Settings, Users } from 'lucide-react'
import { cn } from '@shared/lib/cn'
import { Button } from '@shared/ui/button'
import { Kbd } from '@shared/ui/kbd'
import { Sidebar, SidebarNavItem } from '@shared/ui/sidebar'

const NAV_ITEMS = [
    {
        id: 'overview',
        label: '워크스페이스 개요',
        href: '#workspace-overview',
        icon: Activity,
        description: '최근 배포와 문서 변경을 한 화면에서 확인합니다.',
    },
    {
        id: 'deployments',
        label: '배포',
        href: '#workspace-deployments',
        icon: Rocket,
        description: 'production과 preview 환경의 배포 기록을 관리합니다.',
    },
    {
        id: 'documents',
        label: '문서',
        href: '#workspace-documents',
        icon: FileText,
        description: '팀이 함께 편집하는 운영 문서와 회고를 모아 둡니다.',
    },
    { id: 'members', label: '멤버', href: '#workspace-members', icon: Users, description: '멤버를 초대하고 역할별 권한을 조정합니다.' },
    { id: 'settings', label: '설정', href: '#workspace-settings', icon: Settings, description: '워크스페이스 이름, 도메인, 결제 정보를 바꿉니다.' },
] as const

type NavItemId = (typeof NAV_ITEMS)[number]['id']

const ENVIRONMENT_LABEL = 'prod-seoul-01'
const SHORTCUT_LABEL = 'Ctrl+B'
const SHORTCUT_COMPACT_LABEL = '^B'

export const SidebarDemo: FC = () => {
    const [isCollapsed, setIsCollapsed] = useState(false)
    const [isMobileOpen, setIsMobileOpen] = useState(false)
    const [activeItemId, setActiveItemId] = useState<NavItemId>('deployments')

    const activeItem = NAV_ITEMS.find((item) => item.id === activeItemId) ?? NAV_ITEMS[0]

    const handleNavigate = (event: MouseEvent<HTMLAnchorElement>, itemId: NavItemId) => {
        event.preventDefault()
        setActiveItemId(itemId)
        setIsMobileOpen(false)
    }

    return (
        <section className='flex max-w-5xl min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>데스크톱 레일 · 접기와 Ctrl+B · 768px 미만 모바일 시트</p>
            <div className='flex h-80 min-w-0 border border-border bg-background'>
                <Sidebar
                    isCollapsed={isCollapsed}
                    onToggle={() => setIsCollapsed((prev) => !prev)}
                    hasKeyboardShortcut
                    isMobileOpen={isMobileOpen}
                    onMobileOpenChange={setIsMobileOpen}
                    brand='ACME 워크스페이스'
                    footer={
                        <div
                            className={cn(
                                'flex w-full items-center text-2xs text-muted-foreground',
                                isCollapsed ? 'justify-center' : 'justify-between px-3',
                            )}>
                            {!isCollapsed && <span className='font-mono'>{ENVIRONMENT_LABEL}</span>}
                            <Kbd title={isCollapsed ? SHORTCUT_LABEL : undefined}>{isCollapsed ? SHORTCUT_COMPACT_LABEL : SHORTCUT_LABEL}</Kbd>
                        </div>
                    }>
                    {NAV_ITEMS.map((item) => {
                        const Icon = item.icon
                        return (
                            <SidebarNavItem key={item.id} asChild isActive={item.id === activeItemId} isCollapsed={isCollapsed} icon={<Icon />}>
                                <Link href={item.href} onClick={(event) => handleNavigate(event, item.id)}>
                                    {item.label}
                                </Link>
                            </SidebarNavItem>
                        )
                    })}
                </Sidebar>
                <div className='flex min-w-0 flex-1 flex-col bg-card'>
                    <div className='flex h-sub-bar shrink-0 items-stretch border-b border-border'>
                        <Button
                            variant='ghost'
                            size='bar-icon'
                            aria-label='워크스페이스 메뉴 열기'
                            onClick={() => setIsMobileOpen(true)}
                            className='border-r border-border md:hidden'>
                            <Menu className='size-4' />
                        </Button>
                        <p className='min-w-0 self-center truncate px-3 text-xs leading-normal font-semibold text-foreground'>{activeItem.label}</p>
                    </div>
                    <div className='flex flex-col gap-2 p-3 text-xs leading-relaxed text-muted-foreground'>
                        <p>{activeItem.description}</p>
                        <p>
                            레일 <span className='text-foreground tabular-nums'>{isCollapsed ? '접힘 48px' : '펼침 256px'}</span>
                        </p>
                    </div>
                </div>
            </div>
        </section>
    )
}
