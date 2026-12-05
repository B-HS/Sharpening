import { expect, type Locator, type Page } from '@playwright/test'
import { CONTROL_HEIGHT_BAR_PX, CONTROL_HEIGHT_COMPACT_PX, CONTROL_HEIGHT_ROW_PX, ROUTE_PATH, SLOT, VIEWPORTS } from './constants'
import { openOverlay, type OverlayActivation, type OverlayFocusTarget } from './overlay'

export const FLOATING_SIDE_OFFSET_PX = 4
export const FLOATING_COLLISION_PADDING_PX = 8
export const STRUCTURE_RADIUS = '0px'
export const CONTROL_RADIUS = '2px'
export const MENU_ROW_HEIGHT_PX = CONTROL_HEIGHT_COMPACT_PX

const TOOLTIP_DELAYED_OPEN_STATE = 'delayed-open'
const MENU_ROW_SELECTOR = '[role="menuitem"], [role="menuitemradio"], [role="menuitemcheckbox"]'
const OPTION_ROW_SELECTOR = '[role="option"]'
const EDITOR_TAB_NAME = '실시간 Markdown Editor'
const TAB_ACTIVE_STATE = 'active'
export const EXAMPLES_MENU_TRIGGER_NAME = /^페이지 예시/

type FocusLocator = (page: Page, trigger: Locator) => Locator

const FOCUS_TRIGGER: FocusLocator = (_page, trigger) => trigger
const FOCUS_DOCUMENT: FocusLocator = (page) => page.locator('body')
const FOCUS_EDITOR_TAB: FocusLocator = (page) => page.getByRole('tab', { name: EDITOR_TAB_NAME, exact: true })

export type ListAlignment = {
    align: 'start' | 'end'
    isTriggerWidth: boolean
    triggerHeightPx: number
}

export type FloatingTarget = {
    id: string
    title: string
    path: string
    viewports: readonly (typeof VIEWPORTS)[number][]
    surfaceSlot: string
    radius: string
    activation: OverlayActivation
    focusTarget: OverlayFocusTarget
    openState: string
    closesOnPointerLeave: boolean
    isOpenedByTriggerHover: boolean
    rowHeightPx: number | null
    hasControls: boolean
    listAlignment: ListAlignment | null
    prepare: ((page: Page) => Promise<void>) | null
    locateTrigger: (page: Page) => Locator
    locateOverlay: (page: Page) => Locator
    locateRows: ((overlay: Locator) => Locator) | null
    locateFocusAfterEscape: FocusLocator
    locateFocusAfterOutsideClick: FocusLocator
}

const openEditorTab = async (page: Page) => {
    const tab = page.getByRole('tab', { name: EDITOR_TAB_NAME, exact: true })

    if ((await tab.getAttribute('data-state')) !== TAB_ACTIVE_STATE) {
        await tab.click()
    }

    await expect(tab).toHaveAttribute('data-state', TAB_ACTIVE_STATE)
}

export const FLOATING_TARGET = {
    PRESET_DROPDOWN_MENU: {
        id: 'preset-dropdown-menu',
        title: 'ThemeBar 프리셋 DropdownMenu',
        path: ROUTE_PATH.HOME,
        viewports: VIEWPORTS,
        surfaceSlot: 'dropdown-menu-content',
        radius: STRUCTURE_RADIUS,
        activation: 'keyboard',
        focusTarget: 'overlay',
        openState: 'open',
        closesOnPointerLeave: false,
        isOpenedByTriggerHover: false,
        rowHeightPx: MENU_ROW_HEIGHT_PX,
        hasControls: false,
        listAlignment: null,
        prepare: null,
        locateTrigger: (page) => page.getByRole('button', { name: '팔레트 및 반경 프리셋 설정', exact: true, includeHidden: true }),
        locateOverlay: (page) => page.locator(SLOT.DROPDOWN_MENU_CONTENT),
        locateRows: (overlay) => overlay.locator(MENU_ROW_SELECTOR),
        locateFocusAfterEscape: FOCUS_TRIGGER,
        locateFocusAfterOutsideClick: FOCUS_TRIGGER,
    },
    THEME_TOGGLE_TOOLTIP: {
        id: 'theme-toggle-tooltip',
        title: 'ThemeBar 테마 전환 Tooltip',
        path: ROUTE_PATH.HOME,
        viewports: VIEWPORTS,
        surfaceSlot: 'tooltip-content',
        radius: CONTROL_RADIUS,
        activation: 'hover',
        focusTarget: 'unchanged',
        openState: TOOLTIP_DELAYED_OPEN_STATE,
        closesOnPointerLeave: false,
        isOpenedByTriggerHover: true,
        rowHeightPx: null,
        hasControls: false,
        listAlignment: null,
        prepare: null,
        locateTrigger: (page) => page.getByRole('button', { name: /모드로 전환$/, includeHidden: true }),
        locateOverlay: (page) => page.locator(SLOT.TOOLTIP_CONTENT),
        locateRows: null,
        locateFocusAfterEscape: FOCUS_DOCUMENT,
        locateFocusAfterOutsideClick: FOCUS_DOCUMENT,
    },
    PRESET_TRIGGER_TOOLTIP: {
        id: 'preset-trigger-tooltip',
        title: 'ThemeBar 프리셋 트리거 Tooltip',
        path: ROUTE_PATH.HOME,
        viewports: VIEWPORTS,
        surfaceSlot: 'tooltip-content',
        radius: CONTROL_RADIUS,
        activation: 'hover',
        focusTarget: 'unchanged',
        openState: TOOLTIP_DELAYED_OPEN_STATE,
        closesOnPointerLeave: false,
        isOpenedByTriggerHover: true,
        rowHeightPx: null,
        hasControls: false,
        listAlignment: null,
        prepare: null,
        locateTrigger: (page) => page.getByRole('button', { name: '팔레트 및 반경 프리셋 설정', exact: true, includeHidden: true }),
        locateOverlay: (page) => page.locator(SLOT.TOOLTIP_CONTENT),
        locateRows: null,
        locateFocusAfterEscape: FOCUS_DOCUMENT,
        locateFocusAfterOutsideClick: FOCUS_DOCUMENT,
    },
    EXAMPLES_MENU: {
        id: 'examples-menu',
        title: '헤더 페이지 예시 DropdownMenu',
        path: ROUTE_PATH.PAAS_CONSOLE,
        viewports: VIEWPORTS,
        surfaceSlot: 'dropdown-menu-content',
        radius: STRUCTURE_RADIUS,
        activation: 'keyboard',
        focusTarget: 'overlay',
        openState: 'open',
        closesOnPointerLeave: false,
        isOpenedByTriggerHover: false,
        rowHeightPx: MENU_ROW_HEIGHT_PX,
        hasControls: true,
        listAlignment: null,
        prepare: null,
        locateTrigger: (page) => page.locator(SLOT.THEME_BAR).getByRole('button', { name: EXAMPLES_MENU_TRIGGER_NAME, includeHidden: true }),
        locateOverlay: (page) => page.locator(SLOT.DROPDOWN_MENU_CONTENT),
        locateRows: (overlay) => overlay.locator(MENU_ROW_SELECTOR),
        locateFocusAfterEscape: FOCUS_TRIGGER,
        locateFocusAfterOutsideClick: FOCUS_TRIGGER,
    },
    STATUS_DROPDOWN_MENU: {
        id: 'status-dropdown-menu',
        title: '상태 점검 DropdownMenu',
        path: ROUTE_PATH.PAAS_CONSOLE,
        viewports: VIEWPORTS,
        surfaceSlot: 'dropdown-menu-content',
        radius: STRUCTURE_RADIUS,
        activation: 'keyboard',
        focusTarget: 'overlay',
        openState: 'open',
        closesOnPointerLeave: false,
        isOpenedByTriggerHover: false,
        rowHeightPx: MENU_ROW_HEIGHT_PX,
        hasControls: false,
        listAlignment: null,
        prepare: null,
        locateTrigger: (page) => page.getByRole('button', { name: '상태 시뮬레이션', exact: true, includeHidden: true }),
        locateOverlay: (page) => page.locator(SLOT.DROPDOWN_MENU_CONTENT),
        locateRows: (overlay) => overlay.locator(MENU_ROW_SELECTOR),
        locateFocusAfterEscape: FOCUS_TRIGGER,
        locateFocusAfterOutsideClick: FOCUS_TRIGGER,
    },
    ENVIRONMENT_SELECT: {
        id: 'environment-select',
        title: '배포 환경 Select',
        path: ROUTE_PATH.PAAS_CONSOLE,
        viewports: VIEWPORTS,
        surfaceSlot: 'select-content',
        radius: STRUCTURE_RADIUS,
        activation: 'keyboard',
        focusTarget: 'overlay',
        openState: 'open',
        closesOnPointerLeave: false,
        isOpenedByTriggerHover: false,
        rowHeightPx: MENU_ROW_HEIGHT_PX,
        hasControls: false,
        listAlignment: { align: 'start', isTriggerWidth: true, triggerHeightPx: CONTROL_HEIGHT_BAR_PX },
        prepare: null,
        locateTrigger: (page) => page.getByRole('combobox', { name: '배포 환경 선택', exact: true, includeHidden: true }),
        locateOverlay: (page) => page.locator(SLOT.SELECT_CONTENT),
        locateRows: (overlay) => overlay.locator(OPTION_ROW_SELECTOR),
        locateFocusAfterEscape: FOCUS_TRIGGER,
        locateFocusAfterOutsideClick: FOCUS_TRIGGER,
    },
    REGION_COMBOBOX: {
        id: 'region-combobox',
        title: '리전 필터 Combobox',
        path: ROUTE_PATH.PAAS_CONSOLE,
        viewports: VIEWPORTS,
        surfaceSlot: 'popover-content',
        radius: STRUCTURE_RADIUS,
        activation: 'keyboard',
        focusTarget: 'overlay',
        openState: 'open',
        closesOnPointerLeave: false,
        isOpenedByTriggerHover: false,
        rowHeightPx: MENU_ROW_HEIGHT_PX,
        hasControls: true,
        listAlignment: { align: 'start', isTriggerWidth: false, triggerHeightPx: CONTROL_HEIGHT_BAR_PX },
        prepare: null,
        locateTrigger: (page) => page.getByRole('combobox', { name: '리전 필터', exact: true, includeHidden: true }),
        locateOverlay: (page) => page.locator(SLOT.POPOVER_CONTENT),
        locateRows: (overlay) => overlay.locator(OPTION_ROW_SELECTOR),
        locateFocusAfterEscape: FOCUS_TRIGGER,
        locateFocusAfterOutsideClick: FOCUS_DOCUMENT,
    },
    DEPLOY_DATE_PICKER: {
        id: 'deploy-date-picker',
        title: '배포 기준일 DatePicker',
        path: ROUTE_PATH.PAAS_CONSOLE,
        viewports: VIEWPORTS,
        surfaceSlot: 'popover-content',
        radius: STRUCTURE_RADIUS,
        activation: 'keyboard',
        focusTarget: 'overlay',
        openState: 'open',
        closesOnPointerLeave: false,
        isOpenedByTriggerHover: false,
        rowHeightPx: null,
        hasControls: true,
        listAlignment: { align: 'start', isTriggerWidth: false, triggerHeightPx: CONTROL_HEIGHT_BAR_PX },
        prepare: null,
        locateTrigger: (page) => page.locator(SLOT.DATE_PICKER),
        locateOverlay: (page) => page.locator(SLOT.POPOVER_CONTENT),
        locateRows: null,
        locateFocusAfterEscape: FOCUS_TRIGGER,
        locateFocusAfterOutsideClick: FOCUS_DOCUMENT,
    },
    DEPLOYMENT_CONTEXT_MENU: {
        id: 'deployment-context-menu',
        title: '배포 표 ContextMenu',
        path: ROUTE_PATH.PAAS_CONSOLE,
        viewports: VIEWPORTS,
        surfaceSlot: 'context-menu-content',
        radius: STRUCTURE_RADIUS,
        activation: 'context-menu',
        focusTarget: 'overlay',
        openState: 'open',
        closesOnPointerLeave: false,
        isOpenedByTriggerHover: false,
        rowHeightPx: MENU_ROW_HEIGHT_PX,
        hasControls: false,
        listAlignment: null,
        prepare: null,
        locateTrigger: (page) => page.locator(SLOT.CONTEXT_MENU_TRIGGER).getByRole('cell', { includeHidden: true }).first(),
        locateOverlay: (page) => page.locator(SLOT.CONTEXT_MENU_CONTENT),
        locateRows: (overlay) => overlay.locator(MENU_ROW_SELECTOR),
        locateFocusAfterEscape: (page) => page.locator(SLOT.TABS_CONTENT).filter({ has: page.locator(SLOT.CONTEXT_MENU_TRIGGER) }),
        locateFocusAfterOutsideClick: (page) => page.locator(SLOT.TABS_CONTENT).filter({ has: page.locator(SLOT.CONTEXT_MENU_TRIGGER) }),
    },
    REFRESH_TOOLTIP: {
        id: 'refresh-tooltip',
        title: '메트릭 새로고침 Tooltip',
        path: ROUTE_PATH.PAAS_CONSOLE,
        viewports: VIEWPORTS,
        surfaceSlot: 'tooltip-content',
        radius: CONTROL_RADIUS,
        activation: 'hover',
        focusTarget: 'unchanged',
        openState: TOOLTIP_DELAYED_OPEN_STATE,
        closesOnPointerLeave: false,
        isOpenedByTriggerHover: true,
        rowHeightPx: null,
        hasControls: false,
        listAlignment: null,
        prepare: null,
        locateTrigger: (page) => page.getByRole('button', { name: '메트릭 새로고침', exact: true, includeHidden: true }),
        locateOverlay: (page) => page.locator(SLOT.TOOLTIP_CONTENT),
        locateRows: null,
        locateFocusAfterEscape: FOCUS_DOCUMENT,
        locateFocusAfterOutsideClick: FOCUS_DOCUMENT,
    },
    INCIDENT_SHEET_TRIGGER_TOOLTIP: {
        id: 'incident-sheet-trigger-tooltip',
        title: '인시던트 시트 트리거 Tooltip',
        path: ROUTE_PATH.PAAS_CONSOLE,
        viewports: VIEWPORTS,
        surfaceSlot: 'tooltip-content',
        radius: CONTROL_RADIUS,
        activation: 'hover',
        focusTarget: 'unchanged',
        openState: TOOLTIP_DELAYED_OPEN_STATE,
        closesOnPointerLeave: false,
        isOpenedByTriggerHover: true,
        rowHeightPx: null,
        hasControls: false,
        listAlignment: null,
        prepare: null,
        locateTrigger: (page) => page.getByRole('button', { name: '활성 인시던트 시트 열기', exact: true, includeHidden: true }),
        locateOverlay: (page) => page.locator(SLOT.TOOLTIP_CONTENT),
        locateRows: null,
        locateFocusAfterEscape: FOCUS_DOCUMENT,
        locateFocusAfterOutsideClick: FOCUS_DOCUMENT,
    },
    FILE_MENUBAR_MENU: {
        id: 'file-menubar-menu',
        title: '파일 Menubar 메뉴',
        path: ROUTE_PATH.MEDIA_STUDIO,
        viewports: VIEWPORTS,
        surfaceSlot: 'menubar-content',
        radius: STRUCTURE_RADIUS,
        activation: 'keyboard',
        focusTarget: 'overlay',
        openState: 'open',
        closesOnPointerLeave: false,
        isOpenedByTriggerHover: false,
        rowHeightPx: MENU_ROW_HEIGHT_PX,
        hasControls: false,
        listAlignment: null,
        prepare: null,
        locateTrigger: (page) => page.getByRole('menuitem', { name: '파일', exact: true, includeHidden: true }),
        locateOverlay: (page) => page.locator(SLOT.MENUBAR_CONTENT),
        locateRows: (overlay) => overlay.locator(MENU_ROW_SELECTOR),
        locateFocusAfterEscape: FOCUS_TRIGGER,
        locateFocusAfterOutsideClick: FOCUS_DOCUMENT,
    },
    CANVAS_CONTEXT_MENU: {
        id: 'canvas-context-menu',
        title: '캔버스 ContextMenu',
        path: ROUTE_PATH.MEDIA_STUDIO,
        viewports: VIEWPORTS,
        surfaceSlot: 'context-menu-content',
        radius: STRUCTURE_RADIUS,
        activation: 'context-menu',
        focusTarget: 'overlay',
        openState: 'open',
        closesOnPointerLeave: false,
        isOpenedByTriggerHover: false,
        rowHeightPx: MENU_ROW_HEIGHT_PX,
        hasControls: false,
        listAlignment: null,
        prepare: null,
        locateTrigger: (page) => page.locator(SLOT.CONTEXT_MENU_TRIGGER).getByText('우클릭 도구 메뉴'),
        locateOverlay: (page) => page.locator(SLOT.CONTEXT_MENU_CONTENT),
        locateRows: (overlay) => overlay.locator(MENU_ROW_SELECTOR),
        locateFocusAfterEscape: FOCUS_DOCUMENT,
        locateFocusAfterOutsideClick: FOCUS_DOCUMENT,
    },
    ICC_HOVER_CARD: {
        id: 'icc-hover-card',
        title: '프로파일 ICC HoverCard',
        path: ROUTE_PATH.MEDIA_STUDIO,
        viewports: VIEWPORTS,
        surfaceSlot: 'hover-card-content',
        radius: STRUCTURE_RADIUS,
        activation: 'hover',
        focusTarget: 'unchanged',
        openState: 'open',
        closesOnPointerLeave: true,
        isOpenedByTriggerHover: true,
        rowHeightPx: null,
        hasControls: false,
        listAlignment: null,
        prepare: null,
        locateTrigger: (page) => page.getByRole('button', { name: '프로파일 ICC', exact: true, includeHidden: true }),
        locateOverlay: (page) => page.locator(SLOT.HOVER_CARD_CONTENT),
        locateRows: null,
        locateFocusAfterEscape: FOCUS_DOCUMENT,
        locateFocusAfterOutsideClick: FOCUS_DOCUMENT,
    },
    MODEL_HOVER_CARD: {
        id: 'model-hover-card',
        title: '모델 정보 HoverCard',
        path: ROUTE_PATH.AI_WORKBENCH,
        viewports: VIEWPORTS,
        surfaceSlot: 'hover-card-content',
        radius: STRUCTURE_RADIUS,
        activation: 'hover',
        focusTarget: 'unchanged',
        openState: 'open',
        closesOnPointerLeave: true,
        isOpenedByTriggerHover: true,
        rowHeightPx: null,
        hasControls: false,
        listAlignment: null,
        prepare: null,
        locateTrigger: (page) => page.getByRole('button', { name: '모델 정보', exact: true, includeHidden: true }),
        locateOverlay: (page) => page.locator(SLOT.HOVER_CARD_CONTENT),
        locateRows: null,
        locateFocusAfterEscape: FOCUS_DOCUMENT,
        locateFocusAfterOutsideClick: FOCUS_DOCUMENT,
    },
    TEXT_DIRECTION_TOOLTIP: {
        id: 'text-direction-tooltip',
        title: '텍스트 방향 전환 Tooltip',
        path: ROUTE_PATH.AI_WORKBENCH,
        viewports: VIEWPORTS,
        surfaceSlot: 'tooltip-content',
        radius: CONTROL_RADIUS,
        activation: 'hover',
        focusTarget: 'unchanged',
        openState: TOOLTIP_DELAYED_OPEN_STATE,
        closesOnPointerLeave: false,
        isOpenedByTriggerHover: true,
        rowHeightPx: null,
        hasControls: false,
        listAlignment: null,
        prepare: null,
        locateTrigger: (page) => page.getByRole('button', { name: /^텍스트 방향 전환/, includeHidden: true }),
        locateOverlay: (page) => page.locator(SLOT.TOOLTIP_CONTENT),
        locateRows: null,
        locateFocusAfterEscape: FOCUS_DOCUMENT,
        locateFocusAfterOutsideClick: FOCUS_DOCUMENT,
    },
    GETTING_STARTED_NAVIGATION_MENU: {
        id: 'getting-started-navigation-menu',
        title: '시작하기 NavigationMenu 드롭다운',
        path: ROUTE_PATH.DEVELOPER_PORTAL,
        viewports: VIEWPORTS,
        surfaceSlot: 'navigation-menu-content',
        radius: STRUCTURE_RADIUS,
        activation: 'keyboard',
        focusTarget: 'trigger',
        openState: 'open',
        closesOnPointerLeave: false,
        isOpenedByTriggerHover: true,
        rowHeightPx: MENU_ROW_HEIGHT_PX,
        hasControls: true,
        listAlignment: null,
        prepare: null,
        locateTrigger: (page) => page.locator(SLOT.NAVIGATION_MENU_TRIGGER).filter({ visible: true, hasText: '시작하기' }),
        locateOverlay: (page) => page.locator(SLOT.NAVIGATION_MENU_CONTENT),
        locateRows: (overlay) => overlay.locator(SLOT.NAVIGATION_MENU_LINK),
        locateFocusAfterEscape: FOCUS_TRIGGER,
        locateFocusAfterOutsideClick: FOCUS_DOCUMENT,
    },
    TAG_FILTER_POPOVER: {
        id: 'tag-filter-popover',
        title: '태그 필터 Popover',
        path: ROUTE_PATH.TECH_BLOG,
        viewports: VIEWPORTS,
        surfaceSlot: 'popover-content',
        radius: STRUCTURE_RADIUS,
        activation: 'keyboard',
        focusTarget: 'overlay',
        openState: 'open',
        closesOnPointerLeave: false,
        isOpenedByTriggerHover: false,
        rowHeightPx: MENU_ROW_HEIGHT_PX,
        hasControls: true,
        listAlignment: { align: 'end', isTriggerWidth: false, triggerHeightPx: CONTROL_HEIGHT_ROW_PX },
        prepare: null,
        locateTrigger: (page) => page.getByRole('combobox', { name: '태그 필터', exact: true, includeHidden: true }),
        locateOverlay: (page) => page.locator(SLOT.POPOVER_CONTENT),
        locateRows: (overlay) => overlay.getByRole('button'),
        locateFocusAfterEscape: FOCUS_TRIGGER,
        locateFocusAfterOutsideClick: FOCUS_DOCUMENT,
    },
    EDITOR_BOLD_TOOLTIP: {
        id: 'editor-bold-tooltip',
        title: 'Editor 굵게 Tooltip',
        path: ROUTE_PATH.TECH_BLOG,
        viewports: VIEWPORTS,
        surfaceSlot: 'tooltip-content',
        radius: CONTROL_RADIUS,
        activation: 'hover',
        focusTarget: 'unchanged',
        openState: TOOLTIP_DELAYED_OPEN_STATE,
        closesOnPointerLeave: false,
        isOpenedByTriggerHover: true,
        rowHeightPx: null,
        hasControls: false,
        listAlignment: null,
        prepare: openEditorTab,
        locateTrigger: (page) => page.getByRole('button', { name: '굵게 (600)', exact: true, includeHidden: true }),
        locateOverlay: (page) => page.locator(SLOT.TOOLTIP_CONTENT),
        locateRows: null,
        locateFocusAfterEscape: FOCUS_EDITOR_TAB,
        locateFocusAfterOutsideClick: FOCUS_DOCUMENT,
    },
} as const satisfies Record<string, FloatingTarget>

export const FLOATING_TARGETS: readonly FloatingTarget[] = Object.values(FLOATING_TARGET)

/**
 * Lists the floating targets that exist at a viewport.
 * @param viewport - viewport entry from `VIEWPORTS`
 */
export const listFloatingTargets = (viewport: (typeof VIEWPORTS)[number]) => FLOATING_TARGETS.filter((target) => target.viewports.includes(viewport))

/**
 * Opens a floating target on a page that already shows its route and resolves once the surface is open, settled and focus sits
 * where the target kind puts it. Hover surfaces wait for their open delay by polling the open state rather than a fixed timeout.
 * @param page - page showing the route of the target
 * @param target - entry of `FLOATING_TARGET`
 */
export const openFloatingTarget = async (page: Page, target: FloatingTarget) => {
    await target.prepare?.(page)
    const trigger = target.locateTrigger(page)
    const overlay = target.locateOverlay(page)

    await expect(trigger).toHaveCount(1)
    await openOverlay(page, { trigger, overlay, activation: target.activation, focusTarget: target.focusTarget, openState: target.openState })
    await expect(overlay).toHaveCount(1)

    return { trigger, overlay }
}
