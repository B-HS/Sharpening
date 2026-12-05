import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { COMPONENT_CATALOG } from '@entities/component-doc/component-doc.constant'
import { ComponentDocShell } from '@features/component-doc/component-doc-shell.client'

export const metadata: Metadata = {
    title: {
        template: '%s · 컴포넌트 | Sharpening',
        default: '컴포넌트',
    },
}

const NAV_GROUPS = COMPONENT_CATALOG.map(({ id, title, docs }) => ({ id, title, items: docs.map(({ slug, name }) => ({ slug, name })) }))

const ComponentsLayout = ({ children }: { children: ReactNode }) => <ComponentDocShell groups={NAV_GROUPS}>{children}</ComponentDocShell>

export default ComponentsLayout
