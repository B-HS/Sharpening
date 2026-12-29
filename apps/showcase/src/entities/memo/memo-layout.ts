type MemoPanelSurface = 'docked' | 'sheet' | 'drawer'

export type MemoLayoutId = 'wide' | 'rail' | 'focus' | 'single' | 'phone'

export type MemoLayout = {
    isRail: boolean
    hasList: boolean
    panelSurface: MemoPanelSurface
}

export const MEMO_LAYOUT: Record<MemoLayoutId, MemoLayout> = {
    wide: { isRail: false, hasList: true, panelSurface: 'docked' },
    rail: { isRail: true, hasList: true, panelSurface: 'docked' },
    focus: { isRail: true, hasList: false, panelSurface: 'docked' },
    single: { isRail: true, hasList: false, panelSurface: 'sheet' },
    phone: { isRail: true, hasList: false, panelSurface: 'drawer' },
}

const DESKTOP_MIN_WIDTH_PX = 768
const SIDEBAR_WIDTH_PX = 256
const RAIL_WIDTH_PX = 48
const LIST_WIDTH_PX = 320
const PANEL_WIDTH_PX = 320
const BODY_MIN_WIDTH_PX = 480

export const resolveMemoLayout = (viewportWidth: number, hasPanel: boolean): MemoLayoutId => {
    if (viewportWidth < DESKTOP_MIN_WIDTH_PX) {
        return 'phone'
    }

    const leadingWidth = viewportWidth - BODY_MIN_WIDTH_PX - (hasPanel ? PANEL_WIDTH_PX : 0)

    if (leadingWidth >= SIDEBAR_WIDTH_PX + LIST_WIDTH_PX) {
        return 'wide'
    }

    if (leadingWidth >= RAIL_WIDTH_PX + LIST_WIDTH_PX) {
        return 'rail'
    }

    return hasPanel && leadingWidth >= RAIL_WIDTH_PX ? 'focus' : 'single'
}
