export type ShowcaseRoute = '/paas-console' | '/ai-workbench' | '/workspace-settings' | '/media-studio' | '/developer-portal' | '/tech-blog'

export type ShowcaseMeta = {
    id: string
    index: string
    title: string
    layoutType: string
    dnaFocus: string
    sourceOrigin: string
    route: ShowcaseRoute
    summary: string
}

export type ComponentCoverageCategory = 'Layout' | 'Form' | 'Display' | 'Overlay' | 'AI & Trace' | 'Editorial & Scroll'

export type ComponentCoverageItem = {
    name: string
    slug: string
    category: ComponentCoverageCategory
    route: ShowcaseRoute
    showcaseLabel: string
}
