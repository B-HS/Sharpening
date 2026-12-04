import type { FC } from 'react'
import Link from 'next/link'
import {
    NavigationMenu,
    NavigationMenuContent,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    NavigationMenuTrigger,
} from '@shared/ui/navigation-menu'

const PRODUCT_LINKS = [
    { href: '/examples/paas-console', label: '배포 콘솔' },
    { href: '/examples/workspace-settings', label: '워크스페이스 설정' },
    { href: '/examples/ai-workbench', label: 'AI 워크벤치' },
    { href: '/examples/media-studio', label: '미디어 스튜디오' },
] as const

const RESOURCE_LINKS = [
    { href: '/examples/developer-portal', label: '개발자 포털' },
    { href: '/examples/tech-blog', label: '기술 블로그' },
] as const

export const NavigationMenuDemo: FC = () => (
    <section className='flex max-w-3xl min-w-0 flex-col gap-2'>
        <p className='text-2xs font-medium text-muted-foreground'>드롭다운 트리거 · 최상위 링크 · 활성 링크 · 640px 미만 보조 항목 숨김</p>
        <div className='flex h-10 items-stretch border border-border bg-card'>
            <NavigationMenu aria-label='제품 내비게이션'>
                <NavigationMenuList>
                    <NavigationMenuItem>
                        <NavigationMenuTrigger>제품</NavigationMenuTrigger>
                        <NavigationMenuContent>
                            <div className='flex flex-col'>
                                {PRODUCT_LINKS.map((link) => (
                                    <NavigationMenuLink key={link.href} asChild>
                                        <Link href={link.href}>{link.label}</Link>
                                    </NavigationMenuLink>
                                ))}
                            </div>
                        </NavigationMenuContent>
                    </NavigationMenuItem>
                    <NavigationMenuItem>
                        <NavigationMenuTrigger>리소스</NavigationMenuTrigger>
                        <NavigationMenuContent>
                            <div className='flex flex-col'>
                                {RESOURCE_LINKS.map((link) => (
                                    <NavigationMenuLink key={link.href} asChild>
                                        <Link href={link.href}>{link.label}</Link>
                                    </NavigationMenuLink>
                                ))}
                            </div>
                        </NavigationMenuContent>
                    </NavigationMenuItem>
                    <NavigationMenuItem>
                        <NavigationMenuLink asChild active>
                            <Link href='/components'>컴포넌트</Link>
                        </NavigationMenuLink>
                    </NavigationMenuItem>
                    <NavigationMenuItem className='hidden sm:flex'>
                        <NavigationMenuLink asChild>
                            <Link href='/examples'>예시 화면</Link>
                        </NavigationMenuLink>
                    </NavigationMenuItem>
                </NavigationMenuList>
            </NavigationMenu>
        </div>
    </section>
)
