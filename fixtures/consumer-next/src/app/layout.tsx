import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import './globals.css'

export const metadata: Metadata = {
    title: 'Sharpening 소비자 스모크',
    description: '패키지 방식으로 설치한 Sharpening 을 소비하는 최소 Next.js 앱',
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
        <body className='min-h-dvh bg-background text-foreground antialiased'>{children}</body>
    </html>
)

export default RootLayout
