import { DEFAULT_PRESET, PALETTE_MODES, THEME_MODES, type SharpeningPreset } from '../../src/shared/constants/preset'

export const E2E_PORT = 3288
export const E2E_BASE_URL = `http://localhost:${E2E_PORT}`

export const VIEWPORT = {
    MOBILE: { id: 'mobile-380x812', width: 380, height: 812 },
    TABLET: { id: 'tablet-768x1024', width: 768, height: 1024 },
    DESKTOP: { id: 'desktop-1440x900', width: 1440, height: 900 },
    QHD: { id: 'qhd-2560x1440', width: 2560, height: 1440 },
    UHD: { id: 'uhd-3840x2160', width: 3840, height: 2160 },
} as const

export const VIEWPORTS = Object.values(VIEWPORT)

export const BREAKPOINT_MD_PX = 768
export const BREAKPOINT_LG_PX = 1024

export const BREAKPOINT_SM_PX = 640
export const BREAKPOINT_XL_PX = 1280
export const BREAKPOINT_2XL_PX = 1536
export const BREAKPOINT_3XL_PX = 1920
export const BREAKPOINT_4XL_PX = 2560

const BREAKPOINT_SWEEP_HEIGHT_PX = 900
const BREAKPOINT_SWEEP_WIDTHS_PX = [640, 1024, 1280, 1536, 1920] as const

export const BREAKPOINT_SWEEP_VIEWPORTS = [
    ...VIEWPORTS,
    ...BREAKPOINT_SWEEP_WIDTHS_PX.map((width) => ({ id: `sweep-${width}x${BREAKPOINT_SWEEP_HEIGHT_PX}`, width, height: BREAKPOINT_SWEEP_HEIGHT_PX })),
].toSorted((first, second) => first.width - second.width)

export const MD_UP_VIEWPORTS = VIEWPORTS.filter((viewport) => viewport.width >= BREAKPOINT_MD_PX)
export const BELOW_MD_VIEWPORTS = VIEWPORTS.filter((viewport) => viewport.width < BREAKPOINT_MD_PX)
export const LG_UP_VIEWPORTS = VIEWPORTS.filter((viewport) => viewport.width >= BREAKPOINT_LG_PX)
export const BELOW_LG_VIEWPORTS = VIEWPORTS.filter((viewport) => viewport.width < BREAKPOINT_LG_PX)

export const ROUTE_PATH = {
    HOME: '/',
    EXAMPLES: '/examples',
    PAAS_CONSOLE: '/examples/paas-console',
    AI_WORKBENCH: '/examples/ai-workbench',
    WORKSPACE_SETTINGS: '/examples/workspace-settings',
    MEDIA_STUDIO: '/examples/media-studio',
    DEVELOPER_PORTAL: '/examples/developer-portal',
    TECH_BLOG: '/examples/tech-blog',
    ADMIN_CONSOLE: '/examples/admin-console',
    ADMIN_MEMBERS: '/examples/admin-console/members',
    ADMIN_MEMBER_DETAIL: '/examples/admin-console/members/m-1003',
    ADMIN_MESSAGES: '/examples/admin-console/messages',
    ADMIN_MESSAGE_DETAIL: '/examples/admin-console/messages/msg-2405',
    ADMIN_DOCUMENTS: '/examples/admin-console/documents',
    ADMIN_DOCUMENT_EDITOR: '/examples/admin-console/documents/doc-303',
    MEMO_WORKSPACE: '/examples/memo-workspace',
    SKILLS: '/skills',
} as const

export const COMPONENTS_PATH = '/components'

const LEGACY_EXAMPLE_ROUTE_PATHS = [
    ROUTE_PATH.PAAS_CONSOLE,
    ROUTE_PATH.AI_WORKBENCH,
    ROUTE_PATH.WORKSPACE_SETTINGS,
    ROUTE_PATH.MEDIA_STUDIO,
    ROUTE_PATH.DEVELOPER_PORTAL,
    ROUTE_PATH.TECH_BLOG,
] as const

export const EXAMPLE_ROUTE_PATHS = [...LEGACY_EXAMPLE_ROUTE_PATHS, ROUTE_PATH.ADMIN_CONSOLE, ROUTE_PATH.MEMO_WORKSPACE] as const

export const ADMIN_ROUTE_PATHS = [
    ROUTE_PATH.ADMIN_CONSOLE,
    ROUTE_PATH.ADMIN_MEMBERS,
    ROUTE_PATH.ADMIN_MEMBER_DETAIL,
    ROUTE_PATH.ADMIN_MESSAGES,
    ROUTE_PATH.ADMIN_MESSAGE_DETAIL,
    ROUTE_PATH.ADMIN_DOCUMENTS,
    ROUTE_PATH.ADMIN_DOCUMENT_EDITOR,
] as const

export const LEGACY_ROUTE_REDIRECTS = LEGACY_EXAMPLE_ROUTE_PATHS.map((path) => ({
    source: path.slice(ROUTE_PATH.EXAMPLES.length),
    destination: path,
}))

export const PERMANENT_REDIRECT_STATUS = 308

const HOME_ROUTE_ID = 'home'

export const toRouteId = (path: string) => (path === ROUTE_PATH.HOME ? HOME_ROUTE_ID : path.slice(1))

export const ROUTES = Object.values(ROUTE_PATH).map((path) => ({ id: toRouteId(path), path }))

export const ROUTE_ID_BY_PATH = Object.fromEntries(ROUTES.map((route) => [route.path, route.id]))

export const SPLIT_WORKBENCH_ROUTES = ROUTES.filter((route) => route.path === ROUTE_PATH.AI_WORKBENCH || route.path === ROUTE_PATH.MEDIA_STUDIO)

export const PRESETS = PALETTE_MODES.flatMap((palette) =>
    THEME_MODES.map((theme) => ({
        id: `${palette}-${theme}`,
        preset: { ...DEFAULT_PRESET, palette, theme },
    })),
)

export const NEUTRAL_PRESETS = PRESETS.filter(({ preset }) => preset.palette === DEFAULT_PRESET.palette)

export const SHARP_PRESET = { ...DEFAULT_PRESET, radius: 'sharp' } as const satisfies SharpeningPreset
export const SHARP_PRESET_ID = `${SHARP_PRESET.palette}-${SHARP_PRESET.theme}-${SHARP_PRESET.radius}`

export const HEADER_HEIGHT_MOBILE_PX = 40
export const HEADER_HEIGHT_DESKTOP_PX = 44
export const SUB_BAR_HEIGHT_PX = 40
export const RAIL_WIDTH_PX = 256
export const BRAND_CELL_WIDTH_MOBILE_PX = 144
export const BAR_CELL_WIDTH_PX = 232
export const RAIL_COLLAPSED_WIDTH_PX = 48
export const BAR_ICON_CELL_WIDTH_PX = 40
export const TOC_RAIL_WIDTH_PX = 40
export const CONTROL_HEIGHT_ROW_PX = 32
export const CONTROL_HEIGHT_BAR_PX = 36
export const CONTROL_HEIGHT_COMPACT_PX = 28
export const LIST_ROW_HEIGHT_PX = { SINGLE: 36, DOUBLE: 56, PROPERTY: 32 } as const
export const LIST_BAR_HEIGHT_PX = 36
export const TABLE_HEAD_HEIGHT_PX = 32
export const HAIRLINE_WIDTH_PX = 1
export const TOUCH_TARGET_MIN_PX = 44
export const SMALL_ICON_BUTTON_MAX_PX = 28
export const HIT_SCAN_LIMIT_PX = 64
export const COARSE_POINTER_QUERY = '(pointer: coarse)'
export const EDITOR_TAB_NAME = '실시간 Markdown Editor'

export const SLOT = {
    THEME_BAR: '[data-slot="theme-bar"]',
    THEME_BAR_SCROLL: '[data-slot="theme-bar-scroll"]',
    THEME_BAR_BRAND: '[data-slot="theme-bar-brand"]',
    SITE_NAV: 'nav[aria-label="사이트 메뉴"]',
    SIDEBAR: '[data-slot="sidebar"]',
    SIDEBAR_HEADER: '[data-slot="sidebar-header"]',
    SIDEBAR_NAV_ITEM: '[data-slot="sidebar-nav-item"]',
    SUB_BAR: '[data-slot="sub-bar"]',
    BOTTOM_BAR: '[data-slot="bottom-bar"]',
    ADMIN_SHELL: '[data-slot="admin-shell"]',
    MEMO_SHELL: '[data-slot="memo-shell"]',
    SCROLLBAR_TOC_RAIL: '[data-slot="scrollbar-toc-rail"]',
    GO_TO_TOP_RAIL: '[data-slot="go-to-top-rail"]',
    BUTTON_GROUP: '[data-slot="button-group"]',
    TABS_LIST: '[data-slot="tabs-list"]',
    TABS_TRIGGER: '[data-slot="tabs-trigger"]',
    NAVIGATION_MENU_LIST: '[data-slot="navigation-menu-list"]',
    NAVIGATION_MENU_TRIGGER: '[data-slot="navigation-menu-trigger"]',
    NAVIGATION_MENU_LINK: '[data-slot="navigation-menu-link"]',
    DIALOG_OVERLAY: '[data-slot="dialog-overlay"]',
    DIALOG_FOOTER: '[data-slot="dialog-footer"]',
    ALERT_DIALOG_OVERLAY: '[data-slot="alert-dialog-overlay"]',
    ALERT_DIALOG_FOOTER: '[data-slot="alert-dialog-footer"]',
    SHEET_OVERLAY: '[data-slot="sheet-overlay"]',
    SHEET_HEADER: '[data-slot="sheet-header"]',
    DRAWER_OVERLAY: '[data-slot="drawer-overlay"]',
    POPOVER_CONTENT: '[data-slot="popover-content"]',
    DROPDOWN_MENU_CONTENT: '[data-slot="dropdown-menu-content"]',
    CONTEXT_MENU_TRIGGER: '[data-slot="context-menu-trigger"]',
    CONTEXT_MENU_CONTENT: '[data-slot="context-menu-content"]',
    MENUBAR_CONTENT: '[data-slot="menubar-content"]',
    SELECT_CONTENT: '[data-slot="select-content"]',
    HOVER_CARD_CONTENT: '[data-slot="hover-card-content"]',
    TOOLTIP_CONTENT: '[data-slot="tooltip-content"]',
    NAVIGATION_MENU: '[data-slot="navigation-menu"]',
    NAVIGATION_MENU_CONTENT: '[data-slot="navigation-menu-content"]',
    DATE_PICKER: '[data-slot="date-picker"]',
    TABS_CONTENT: '[data-slot="tabs-content"]',
    TOAST: '[data-sonner-toast]',
    TOAST_ICON: '[data-icon]',
    TOAST_CONTENT: '[data-content]',
    TOAST_CLOSE_BUTTON: '[data-close-button]',
    COMMAND: '[data-slot="command"]',
    MEDIA_IMAGE: '[data-slot="media-image"]',
    MESSAGE_SCROLLER: '[data-slot="message-scroller"]',
    SKELETON: '[data-slot="skeleton"]',
} as const
