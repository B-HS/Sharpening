import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = {
    title: {
        template: '%s · 페이지 예시 | Sharpening',
        default: '페이지 예시',
    },
}

const ExamplesLayout = ({ children }: { children: ReactNode }) => <>{children}</>

export default ExamplesLayout
