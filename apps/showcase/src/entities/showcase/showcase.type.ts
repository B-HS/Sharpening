export type ShowcaseId =
    'paas-console' | 'ai-workbench' | 'workspace-settings' | 'media-studio' | 'developer-portal' | 'tech-blog' | 'admin-console' | 'memo-workspace'

export type ShowcaseRoute = `/examples/${ShowcaseId}`

export type ShowcaseMeta = {
    id: ShowcaseId
    index: string
    title: string
    navLabel: string
    layoutType: string
    dnaFocus: string
    sourceOrigin: string
    route: ShowcaseRoute
    summary: string
}

export type SiteRoute = '/' | '/components' | '/examples' | '/skills'

export type SiteNavItem = {
    id: string
    label: string
    href: Exclude<SiteRoute, '/'>
    kind: 'link' | 'examples-menu'
    isHiddenBelowSm?: boolean
}
