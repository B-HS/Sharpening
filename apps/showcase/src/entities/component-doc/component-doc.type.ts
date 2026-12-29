export type ComponentDocContent = {
    summary: string
    description: readonly string[]
    usageNotes: readonly string[]
    accessibility: readonly string[]
    props: Readonly<Record<string, Readonly<Record<string, string>>>>
}

export type ComponentDocCategoryId =
    | 'forms-and-actions'
    | 'layout-and-navigation'
    | 'data-display-and-typography'
    | 'overlays-and-feedback'
    | 'ai-and-observability'
    | 'editorial-and-scroll'

export type ComponentDocCategory = {
    id: ComponentDocCategoryId
    title: string
}

export type ComponentDocExampleId =
    'paas-console' | 'ai-workbench' | 'workspace-settings' | 'media-studio' | 'developer-portal' | 'tech-blog' | 'admin-console' | 'memo-workspace'

export type ComponentDocExample = {
    id: ComponentDocExampleId
    href: string
}

export type ComponentDocDependencies = {
    npm: readonly string[]
    registry: readonly string[]
    internal: readonly string[]
}

export type ComponentDocPropOrigin = 'own' | 'variant' | 'override'

export type ComponentDocProp = {
    name: string
    type: string
    isRequired: boolean
    defaultValue: string | null
    origin: ComponentDocPropOrigin
    description: string
}

export type ComponentDocBaseKind = 'element' | 'primitive' | 'component' | 'type'

export type ComponentDocBase = {
    kind: ComponentDocBaseKind
    name: string
    module: string | null
    omittedProps: readonly string[]
}

export type ComponentDocExportKind = 'component' | 'variants' | 'function' | 'type'

export type ComponentDocExport = {
    name: string
    kind: ComponentDocExportKind
    aliasOf: string | null
    dataSlots: readonly string[]
    bases: readonly ComponentDocBase[]
    inheritedPropsNote: string | null
    props: readonly ComponentDocProp[]
}

export type ComponentDocVariantSource = 'cva' | 'union'

export type ComponentDocVariant = {
    exportName: string
    prop: string
    values: readonly string[]
    defaultValue: string | null
    source: ComponentDocVariantSource
    cvaName: string | null
}

export type ComponentDocGlobalPlacement = 'providers' | 'header'

export type ComponentDocUsage = {
    examples: readonly ComponentDocExample[]
    isUsedGlobally: boolean
    globalPlacements: readonly ComponentDocGlobalPlacement[]
}

export type ComponentDocDemo = {
    fileName: string
    source: string
    isClient: boolean
}

export type ComponentDocChangeCategory = '추가' | '변경' | '수정' | '제거'

export type ComponentDocChangeMatch = 'release' | 'mention'

export type ComponentDocChange = {
    version: string
    date: string | null
    category: ComponentDocChangeCategory
    text: string
    match: ComponentDocChangeMatch
}

export type ComponentDoc = {
    slug: string
    name: string
    category: ComponentDocCategory
    order: number
    sourcePath: string
    isClientComponent: boolean
    importPath: string
    registryItemName: string
    dependencies: ComponentDocDependencies
    exports: readonly ComponentDocExport[]
    variants: readonly ComponentDocVariant[]
    cssEquivalent: string
    usage: ComponentDocUsage
    content: Omit<ComponentDocContent, 'props'> | null
    demo: ComponentDocDemo | null
    history: readonly ComponentDocChange[]
    isDocumented: boolean
}
