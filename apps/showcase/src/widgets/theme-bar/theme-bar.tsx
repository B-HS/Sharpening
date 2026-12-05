import Link from 'next/link'
import type { FC } from 'react'
import { SiteNav } from '@features/site-nav/site-nav.client'
import { ThemeSwitcher } from '@features/theme-switcher/theme-switcher.client'

export const ThemeBar: FC = () => (
    <header
        data-slot='theme-bar'
        data-sticky-chrome='header'
        className='sticky top-0 z-30 flex h-header-mobile shrink-0 items-stretch justify-between border-b border-border bg-sidebar px-0 md:h-header'>
        <div
            data-slot='theme-bar-scroll'
            className='flex h-full min-w-0 flex-1 items-stretch overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
            <Link
                href='/'
                data-slot='theme-bar-brand'
                className='inline-flex h-full w-36 shrink-0 items-center border-e border-border px-3.5 font-mono text-xs leading-none font-semibold tracking-tight text-foreground transition-colors outline-none hover:bg-muted/60 focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-ring md:w-rail'>
                SHARPENING
            </Link>
            <SiteNav />
        </div>
        <ThemeSwitcher />
    </header>
)
