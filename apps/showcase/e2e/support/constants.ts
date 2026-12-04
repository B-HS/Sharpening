import { DEFAULT_PRESET, PALETTE_MODES, THEME_MODES, type SharpningPreset } from '../../src/shared/constants/preset'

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

export const MD_UP_VIEWPORTS = VIEWPORTS.filter((viewport) => viewport.width >= BREAKPOINT_MD_PX)
export const BELOW_MD_VIEWPORTS = VIEWPORTS.filter((viewport) => viewport.width < BREAKPOINT_MD_PX)
export const LG_UP_VIEWPORTS = VIEWPORTS.filter((viewport) => viewport.width >= BREAKPOINT_LG_PX)
export const BELOW_LG_VIEWPORTS = VIEWPORTS.filter((viewport) => viewport.width < BREAKPOINT_LG_PX)

export const ROUTE_PATH = {
    HOME: '/',
    PAAS_CONSOLE: '/paas-console',
    AI_WORKBENCH: '/ai-workbench',
    WORKSPACE_SETTINGS: '/workspace-settings',
    MEDIA_STUDIO: '/media-studio',
    DEVELOPER_PORTAL: '/developer-portal',
    TECH_BLOG: '/tech-blog',
} as const

const HOME_ROUTE_ID = 'home'

export const ROUTES = Object.values(ROUTE_PATH).map((path) => ({ id: path === ROUTE_PATH.HOME ? HOME_ROUTE_ID : path.slice(1), path }))

export const ROUTE_ID_BY_PATH = Object.fromEntries(ROUTES.map((route) => [route.path, route.id]))

export const SPLIT_WORKBENCH_ROUTES = ROUTES.filter((route) => route.path === ROUTE_PATH.AI_WORKBENCH || route.path === ROUTE_PATH.MEDIA_STUDIO)

export const PRESETS = PALETTE_MODES.flatMap((palette) =>
    THEME_MODES.map((theme) => ({
        id: `${palette}-${theme}`,
        preset: { ...DEFAULT_PRESET, palette, theme },
    })),
)

export const NEUTRAL_PRESETS = PRESETS.filter(({ preset }) => preset.palette === DEFAULT_PRESET.palette)

export const SHARP_PRESET = { ...DEFAULT_PRESET, radius: 'sharp' } as const satisfies SharpningPreset
export const SHARP_PRESET_ID = `${SHARP_PRESET.palette}-${SHARP_PRESET.theme}-${SHARP_PRESET.radius}`

export const HEADER_HEIGHT_MOBILE_PX = 40
export const HEADER_HEIGHT_DESKTOP_PX = 44
export const SUB_BAR_HEIGHT_PX = 40
export const RAIL_WIDTH_PX = 256
export const RAIL_COLLAPSED_WIDTH_PX = 48
export const BAR_ICON_CELL_WIDTH_PX = 40
export const TOC_RAIL_WIDTH_PX = 32
export const CONTROL_HEIGHT_ROW_PX = 32
export const CONTROL_HEIGHT_BAR_PX = 36
export const CONTROL_HEIGHT_COMPACT_PX = 28
export const HAIRLINE_WIDTH_PX = 1
export const TOUCH_TARGET_MIN_PX = 44
export const SMALL_ICON_BUTTON_MAX_PX = 28
export const HIT_SCAN_LIMIT_PX = 64
export const COARSE_POINTER_QUERY = '(pointer: coarse)'

export const SLOT = {
    THEME_BAR: '[data-slot="theme-bar"]',
    THEME_BAR_SCROLL: '[data-slot="theme-bar-scroll"]',
    THEME_BAR_BRAND: '[data-slot="theme-bar-brand"]',
    SIDEBAR: '[data-slot="sidebar"]',
    SIDEBAR_HEADER: '[data-slot="sidebar-header"]',
    SIDEBAR_NAV_ITEM: '[data-slot="sidebar-nav-item"]',
    SUB_BAR: '[data-slot="sub-bar"]',
    SCROLLBAR_TOC_RAIL: '[data-slot="scrollbar-toc-rail"]',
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
