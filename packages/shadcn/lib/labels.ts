/**
 * Words that Sharpening components render themselves, grouped by component module. Names in braces are placeholders the component fills in.
 */
export type SharpeningLabels = {
    articleFilter: {
        tagFilterLabel: string
        categoryFilter: string
        allCategories: string
        selectedTags: string
        tagSearchPlaceholder: string
        tagSearch: string
        createTag: string
        emptyTagMessage: string
        keywordPlaceholder: string
        keyword: string
        search: string
        activeTags: string
        removeTag: string
    }
    attachment: { remove: string }
    breadcrumb: { ellipsis: string }
    calendar: { previousMonth: string; nextMonth: string; heading: string; grid: string }
    carousel: { ariaLabel: string; roleDescription: string; slideRoleDescription: string; previousSlide: string; nextSlide: string }
    codeBlock: {
        copy: string
        copied: string
        copyCode: string
        codeCopied: string
        copySuccessMessage: string
        copyErrorMessage: string
    }
    combobox: { placeholder: string; searchPlaceholder: string; emptyMessage: string }
    command: { placeholder: string; list: string; emptyMessage: string }
    commentThread: {
        title: string
        bodyPlaceholder: string
        secret: string
        submit: string
        submitting: string
        signInMessage: string
        signIn: string
        loadingMessage: string
        emptyTitle: string
        emptyDescription: string
        editComment: string
        deleteComment: string
        cancelEdit: string
        confirmEdit: string
        secretMessage: string
        deleteTitle: string
        deleteDescription: string
        cancelDelete: string
        confirmDelete: string
    }
    dataTable: { emptyMessage: string }
    datePicker: { placeholder: string; dateInput: string; invalidDateMessage: string; unavailableDateMessage: string }
    dialog: { close: string }
    drawer: { close: string }
    editor: {
        placeholder: string
        textbox: string
        undo: string
        redo: string
        bold: string
        italic: string
        underline: string
        strikethrough: string
        inlineCode: string
        codeBlock: string
        link: string
        image: string
        imageInput: string
        imageSuccessMessage: string
        imageErrorMessage: string
        write: string
        split: string
        preview: string
        emptyPreviewMessage: string
        linkText: string
        linkUrl: string
        applyLink: string
        cancelLink: string
        lineCount: string
        characterCount: string
    }
    flameGraph: { emptyMessage: string; reset: string; frameDescription: string }
    goToTop: { ariaLabel: string }
    heatmap: { emptyMessage: string }
    imageLightbox: { title: string; close: string; previousImage: string; nextImage: string; loading: string; failureMessage: string }
    inputOtp: { ariaLabel: string }
    logFeed: {
        bodyPlaceholder: string
        characterCount: string
        submit: string
        emptyTitle: string
        emptyDescription: string
        deleteEntry: string
        openImage: string
        untitledImage: string
        loadMore: string
        loading: string
        deleteTitle: string
        deleteDescription: string
        cancelDelete: string
        confirmDelete: string
    }
    markdown: { headingLink: string; checked: string; unchecked: string }
    mediaImage: { fallbackLabel: string; failureMessage: string }
    messageScroller: { scrollToLatest: string }
    pagination: {
        navigation: string
        firstPage: string
        previousPage: string
        previous: string
        nextPage: string
        next: string
        lastPage: string
    }
    postCard: { notice: string; hiddenTitle: string }
    resizable: { handle: string }
    sheet: { close: string }
    sidebar: {
        expand: string
        collapse: string
        navigation: string
        mobileTitle: string
        mobileDescription: string
        mobileClose: string
        mobileNavigation: string
    }
    timeSeriesChart: { emptyMessage: string; legend: string; missingValue: string }
    toaster: { containerAriaLabel: string; close: string }
    trace: { span: string; timeline: string; duration: string }
    traceWaterfall: { span: string; duration: string; expand: string; collapse: string; emptyMessage: string; hiddenCount: string }
    userCard: { links: string }
}

/**
 * Labels to replace. Groups and labels left out keep the text of the outer provider, then the built-in text.
 */
export type SharpeningLabelOverrides = { readonly [Group in keyof SharpeningLabels]?: Partial<SharpeningLabels[Group]> }

/**
 * Some labels of one group. An `undefined` label counts as left out, also with `exactOptionalPropertyTypes`.
 */
export type LabelOverride<Labels> = { readonly [Name in keyof Labels]?: Labels[Name] | undefined }

const PLACEHOLDER_PATTERN = /\{(\w+)\}/g
const PLACEHOLDER_BOUNDARY_PATTERN = /(\{\w+\})/

/**
 * Fills the `{name}` placeholders of a label. A placeholder without a value stays as written.
 */
export const formatLabel = (label: string, values: Readonly<Record<string, string | number>>) =>
    label.replace(PLACEHOLDER_PATTERN, (placeholder, name: string) => String(values[name] ?? placeholder))

/**
 * Fills a label like `formatLabel` but keeps the fixed text and each value apart, so that visible text renders them as separate text nodes.
 */
export const formatLabelParts = (label: string, values: Readonly<Record<string, string | number>>) =>
    label
        .split(PLACEHOLDER_BOUNDARY_PATTERN)
        .filter((part) => part !== '')
        .map((part) => formatLabel(part, values))

/**
 * Merges label sets from the weakest to the strongest. An `undefined` label never hides a weaker one.
 */
export const resolveLabels = <Labels extends Readonly<Record<string, string>>>(
    defaults: Labels,
    ...overrides: readonly (LabelOverride<Labels> | undefined)[]
) =>
    overrides.reduce<Labels>(
        (resolved, override) => ({
            ...resolved,
            ...Object.fromEntries(Object.entries(override ?? {}).filter(([, label]) => label !== undefined)),
        }),
        defaults,
    )
