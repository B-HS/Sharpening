const ROW_CLASS = 'flex min-w-0 flex-1 items-center gap-2 px-3'

export const OVERVIEW_ROW = {
    count: 8,
    className: ROW_CLASS,
    linkClassName: `${ROW_CLASS} transition-colors outline-none hover:bg-muted/60 focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset`,
    titleClassName: 'min-w-0 flex-1 truncate leading-normal tabular-nums',
    metaClassName: 'shrink-0 text-2xs leading-normal text-muted-foreground tabular-nums',
    numberClassName: 'shrink-0 text-end font-mono text-2xs leading-normal tabular-nums',
    progressClassName: 'min-w-0 flex-1 *:data-[value=0]:hidden',
    skeletonTitleClassName: 'me-auto w-40 min-w-0 shrink',
    skeletonProgressClassName: 'h-1.5 min-w-0 flex-1',
} as const
