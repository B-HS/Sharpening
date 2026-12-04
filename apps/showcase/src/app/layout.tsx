import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '@app/globals.css'
import { PRE_PAINT_PRESET_SCRIPT } from '@shared/lib/preset-dom'
import { AppProviders } from '@shared/providers/app-providers.client'
import { ThemeBar } from '@widgets/theme-bar/theme-bar'

export const metadata: Metadata = {
    title: {
        template: '%s | Sharpning',
        default: 'Sharpning Design System',
    },
    description: '초저반경·무그림자·고밀도 에지 디자인 시스템 6종 실전 시안',
}

const RootLayout = ({ children }: { children: ReactNode }) => (
    <html
        lang='ko'
        data-scroll-behavior='smooth'
        data-palette='neutral'
        data-theme='dark'
        data-radius='micro'
        className='dark'
        suppressHydrationWarning>
        <head>
            <script dangerouslySetInnerHTML={{ __html: PRE_PAINT_PRESET_SCRIPT }} />
        </head>
        <body className='flex min-h-dvh flex-col bg-background text-foreground antialiased'>
            <AppProviders>
                <ThemeBar />
                <main className='flex min-h-0 flex-1 flex-col'>{children}</main>
            </AppProviders>
        </body>
    </html>
)

export default RootLayout
