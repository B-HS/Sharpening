export const ADMIN_PANE_TITLE_CLASS = 'min-w-0 truncate text-sm leading-normal font-semibold text-foreground'

export const ADMIN_PANE_COUNT_CLASS = 'shrink-0 font-mono text-2xs leading-none text-muted-foreground tabular-nums'

export const ADMIN_HEAD_BAR_CLASS = 'flex h-9 shrink-0 items-stretch justify-between border-b border-border bg-card'

export const ADMIN_FOOT_BAR_CLASS = 'flex h-9 shrink-0 items-stretch justify-between border-t border-border bg-card'

export const ADMIN_ROW_CLASS = {
    single: 'flex h-9 shrink-0 items-stretch border-b border-border bg-card text-xs last:border-b-0',
    double: 'flex h-14 shrink-0 items-stretch border-b border-border bg-card text-xs last:border-b-0',
    property: 'flex h-8 shrink-0 items-stretch border-b border-border bg-card text-xs last:border-b-0',
} as const

export const ADMIN_TABLE_CLASS = '[&_td]:h-9 [&_td]:py-0'
