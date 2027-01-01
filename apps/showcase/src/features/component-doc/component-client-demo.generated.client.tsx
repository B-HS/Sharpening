'use client'

import dynamic from 'next/dynamic'
import type { ComponentType, FC } from 'react'

const CLIENT_DEMOS: Readonly<Partial<Record<string, ComponentType>>> = {
    'input-otp': dynamic(async () => (await import('@features/component-demo/input-otp-demo.client')).InputOtpDemo),
    textarea: dynamic(async () => (await import('@features/component-demo/textarea-demo.client')).TextareaDemo),
    field: dynamic(async () => (await import('@features/component-demo/field-demo.client')).FieldDemo),
    checkbox: dynamic(async () => (await import('@features/component-demo/checkbox-demo.client')).CheckboxDemo),
    switch: dynamic(async () => (await import('@features/component-demo/switch-demo.client')).SwitchDemo),
    slider: dynamic(async () => (await import('@features/component-demo/slider-demo.client')).SliderDemo),
    combobox: dynamic(async () => (await import('@features/component-demo/combobox-demo.client')).ComboboxDemo),
    calendar: dynamic(async () => (await import('@features/component-demo/calendar-demo.client')).CalendarDemo),
    'date-picker': dynamic(async () => (await import('@features/component-demo/date-picker-demo.client')).DatePickerDemo),
    sidebar: dynamic(async () => (await import('@features/component-demo/sidebar-demo.client')).SidebarDemo),
    collapsible: dynamic(async () => (await import('@features/component-demo/collapsible-demo.client')).CollapsibleDemo),
    menubar: dynamic(async () => (await import('@features/component-demo/menubar-demo.client')).MenubarDemo),
    kbd: dynamic(async () => (await import('@features/component-demo/kbd-demo.client')).KbdDemo),
    'data-table': dynamic(async () => (await import('@features/component-demo/data-table-demo.client')).DataTableDemo),
    'alert-dialog': dynamic(async () => (await import('@features/component-demo/alert-dialog-demo.client')).AlertDialogDemo),
    dialog: dynamic(async () => (await import('@features/component-demo/dialog-demo.client')).DialogDemo),
    drawer: dynamic(async () => (await import('@features/component-demo/drawer-demo.client')).DrawerDemo),
    sheet: dynamic(async () => (await import('@features/component-demo/sheet-demo.client')).SheetDemo),
    popover: dynamic(async () => (await import('@features/component-demo/popover-demo.client')).PopoverDemo),
    'dropdown-menu': dynamic(async () => (await import('@features/component-demo/dropdown-menu-demo.client')).DropdownMenuDemo),
    'context-menu': dynamic(async () => (await import('@features/component-demo/context-menu-demo.client')).ContextMenuDemo),
    toast: dynamic(async () => (await import('@features/component-demo/toast-demo.client')).ToastDemo),
    progress: dynamic(async () => (await import('@features/component-demo/progress-demo.client')).ProgressDemo),
    pagination: dynamic(async () => (await import('@features/component-demo/pagination-demo.client')).PaginationDemo),
    toggle: dynamic(async () => (await import('@features/component-demo/toggle-demo.client')).ToggleDemo),
    'toggle-group': dynamic(async () => (await import('@features/component-demo/toggle-group-demo.client')).ToggleGroupDemo),
    attachment: dynamic(async () => (await import('@features/component-demo/attachment-demo.client')).AttachmentDemo),
    command: dynamic(async () => (await import('@features/component-demo/command-demo.client')).CommandDemo),
    questionnaire: dynamic(async () => (await import('@features/component-demo/questionnaire-demo.client')).QuestionnaireDemo),
    'trace-waterfall': dynamic(async () => (await import('@features/component-demo/trace-waterfall-demo.client')).TraceWaterfallDemo),
    'time-series-chart': dynamic(async () => (await import('@features/component-demo/time-series-chart-demo.client')).TimeSeriesChartDemo),
    heatmap: dynamic(async () => (await import('@features/component-demo/heatmap-demo.client')).HeatmapDemo),
    'flame-graph': dynamic(async () => (await import('@features/component-demo/flame-graph-demo.client')).FlameGraphDemo),
    'scrollbar-toc': dynamic(async () => (await import('@features/component-demo/scrollbar-toc-demo.client')).ScrollbarTocDemo),
    'go-to-top': dynamic(async () => (await import('@features/component-demo/go-to-top-demo.client')).GoToTopDemo),
    paginator: dynamic(async () => (await import('@features/component-demo/paginator-demo.client')).PaginatorDemo),
    editor: dynamic(async () => (await import('@features/component-demo/editor-demo.client')).EditorDemo),
    'article-filter': dynamic(async () => (await import('@features/component-demo/article-filter-demo.client')).ArticleFilterDemo),
    'comment-thread': dynamic(async () => (await import('@features/component-demo/comment-thread-demo.client')).CommentThreadDemo),
    'log-feed': dynamic(async () => (await import('@features/component-demo/log-feed-demo.client')).LogFeedDemo),
    'image-lightbox': dynamic(async () => (await import('@features/component-demo/image-lightbox-demo.client')).ImageLightboxDemo),
}

type ComponentClientDemoProps = {
    slug: string
}

export const ComponentClientDemo: FC<ComponentClientDemoProps> = ({ slug }) => {
    const Demo = CLIENT_DEMOS[slug]

    return Demo ? <Demo /> : null
}
