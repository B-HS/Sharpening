import { expect, type Locator, type Page } from '@playwright/test'
import { BELOW_MD_VIEWPORTS, HAIRLINE_WIDTH_PX, ROUTE_PATH, SLOT, VIEWPORTS } from './constants'
import { openOverlay, type OverlayActivation } from './overlay'

export const MODAL_CLOSE_BUTTON_NAME = '닫기'
export const MODAL_CLOSE_BUTTON_SIZE_PX = 24
export const MODAL_VIEWPORT_MARGIN_PX = 16
export const FLOATING_SCROLL_BUTTON_LABELS: readonly string[] = ['맨 위로 이동', '최신 메시지로 이동']
export const LIGHTBOX_PREVIOUS_BUTTON_NAME = '이전 이미지'
export const LIGHTBOX_NEXT_BUTTON_NAME = '다음 이미지'

const DIALOG_MAX_WIDTH_PX = 448
const LIGHTBOX_MAX_WIDTH_PX = 1024
const LIGHTBOX_DIALOG_NAME = '이미지 상세 보기'
const ALL_SIDES_BORDER = { top: HAIRLINE_WIDTH_PX, right: HAIRLINE_WIDTH_PX, bottom: HAIRLINE_WIDTH_PX, left: HAIRLINE_WIDTH_PX }
const NO_BORDER = { top: 0, right: 0, bottom: 0, left: 0 }
const ALERT_SEMANTIC_BAR_EDGE = { slot: 'alert', side: 'left', width: 4 }
const CORNER_CLOSE_BUTTON_INSET = { top: 12, right: 12 }

export type ModalTarget = {
    id: string
    title: string
    path: string
    viewports: readonly (typeof VIEWPORTS)[number][]
    surfaceSlot: string
    borderWidths: typeof ALL_SIDES_BORDER
    thickBorderEdges: readonly { slot: string; side: string; width: number }[]
    centeredMaxWidthPx: number | null
    closeButtonInset: typeof CORNER_CLOSE_BUTTON_INSET | null
    locateTrigger: (page: Page) => Locator
    locateOverlay: (page: Page) => Locator
    locateBackdrop: ((page: Page) => Locator) | null
    locateFooter: ((overlay: Locator) => Locator) | null
    waitUntilReady: ((overlay: Locator) => Promise<void>) | null
}

const waitForLightboxImage = async (overlay: Locator) => {
    const image = overlay.locator(`${SLOT.MEDIA_IMAGE} img`)

    await expect(image).toHaveCount(1)
    await expect(image).toHaveJSProperty('complete', true)
    await expect(image).toHaveCSS('opacity', '1')
    await expect(overlay.locator(SLOT.SKELETON)).toHaveCount(0)
}

export const MODAL_TARGET = {
    INVITE_DIALOG: {
        id: 'invite-dialog',
        title: '멤버 초대 Dialog',
        path: ROUTE_PATH.WORKSPACE_SETTINGS,
        viewports: VIEWPORTS,
        surfaceSlot: 'dialog-content',
        borderWidths: ALL_SIDES_BORDER,
        thickBorderEdges: [],
        centeredMaxWidthPx: DIALOG_MAX_WIDTH_PX,
        closeButtonInset: CORNER_CLOSE_BUTTON_INSET,
        locateTrigger: (page) => page.getByRole('button', { name: '멤버 초대', exact: true }),
        locateOverlay: (page) => page.getByRole('dialog', { name: '새 멤버 초대' }),
        locateBackdrop: (page) => page.locator(SLOT.DIALOG_OVERLAY),
        locateFooter: (overlay) => overlay.locator(SLOT.DIALOG_FOOTER),
        waitUntilReady: null,
    },
    DELETE_ALERT_DIALOG: {
        id: 'delete-alert-dialog',
        title: '워크스페이스 삭제 AlertDialog',
        path: ROUTE_PATH.WORKSPACE_SETTINGS,
        viewports: VIEWPORTS,
        surfaceSlot: 'alert-dialog-content',
        borderWidths: ALL_SIDES_BORDER,
        thickBorderEdges: [],
        centeredMaxWidthPx: DIALOG_MAX_WIDTH_PX,
        closeButtonInset: null,
        locateTrigger: (page) => page.getByRole('button', { name: '워크스페이스 삭제', exact: true }),
        locateOverlay: (page) => page.getByRole('alertdialog', { name: '워크스페이스를 삭제하시겠습니까?' }),
        locateBackdrop: (page) => page.locator(SLOT.ALERT_DIALOG_OVERLAY),
        locateFooter: (overlay) => overlay.locator(SLOT.ALERT_DIALOG_FOOTER),
        waitUntilReady: null,
    },
    AUDIT_DRAWER: {
        id: 'audit-drawer',
        title: '감사 로그 Drawer',
        path: ROUTE_PATH.WORKSPACE_SETTINGS,
        viewports: VIEWPORTS,
        surfaceSlot: 'drawer-content',
        borderWidths: { ...NO_BORDER, top: HAIRLINE_WIDTH_PX },
        thickBorderEdges: [],
        centeredMaxWidthPx: null,
        closeButtonInset: CORNER_CLOSE_BUTTON_INSET,
        locateTrigger: (page) => page.getByRole('button', { name: '감사 로그', exact: true }),
        locateOverlay: (page) => page.getByRole('dialog', { name: '최근 보안 변경 이력' }),
        locateBackdrop: (page) => page.locator(SLOT.DRAWER_OVERLAY),
        locateFooter: null,
        waitUntilReady: null,
    },
    INCIDENT_SHEET: {
        id: 'incident-sheet',
        title: '활성 인시던트 Sheet',
        path: ROUTE_PATH.PAAS_CONSOLE,
        viewports: VIEWPORTS,
        surfaceSlot: 'sheet-content',
        borderWidths: { ...NO_BORDER, left: HAIRLINE_WIDTH_PX },
        thickBorderEdges: [ALERT_SEMANTIC_BAR_EDGE],
        centeredMaxWidthPx: null,
        closeButtonInset: CORNER_CLOSE_BUTTON_INSET,
        locateTrigger: (page) => page.getByRole('button', { name: '활성 인시던트 시트 열기', exact: true }),
        locateOverlay: (page) => page.getByRole('dialog', { name: '활성 인시던트' }),
        locateBackdrop: (page) => page.locator(SLOT.SHEET_OVERLAY),
        locateFooter: null,
        waitUntilReady: null,
    },
    MOBILE_SIDEBAR_SHEET: {
        id: 'mobile-sidebar-sheet',
        title: '모바일 Sidebar Sheet',
        path: ROUTE_PATH.PAAS_CONSOLE,
        viewports: BELOW_MD_VIEWPORTS,
        surfaceSlot: 'sheet-content',
        borderWidths: { ...NO_BORDER, right: HAIRLINE_WIDTH_PX },
        thickBorderEdges: [],
        centeredMaxWidthPx: null,
        closeButtonInset: null,
        locateTrigger: (page) => page.getByRole('button', { name: '모바일 사이드바 열기', exact: true }),
        locateOverlay: (page) => page.getByRole('dialog', { name: 'EDGE CLOUD' }),
        locateBackdrop: (page) => page.locator(SLOT.SHEET_OVERLAY),
        locateFooter: null,
        waitUntilReady: null,
    },
    COMMAND_PALETTE: {
        id: 'command-palette',
        title: 'Command 팔레트',
        path: ROUTE_PATH.AI_WORKBENCH,
        viewports: VIEWPORTS,
        surfaceSlot: 'popover-content',
        borderWidths: ALL_SIDES_BORDER,
        thickBorderEdges: [],
        centeredMaxWidthPx: null,
        closeButtonInset: null,
        locateTrigger: (page) => page.getByRole('button', { name: 'Ctrl+K', exact: true }),
        locateOverlay: (page) => page.locator(SLOT.POPOVER_CONTENT).filter({ has: page.locator(SLOT.COMMAND) }),
        locateBackdrop: null,
        locateFooter: null,
        waitUntilReady: null,
    },
    GALLERY_LIGHTBOX: {
        id: 'gallery-lightbox',
        title: '아키텍처 갤러리 ImageLightbox',
        path: ROUTE_PATH.TECH_BLOG,
        viewports: VIEWPORTS,
        surfaceSlot: 'dialog-content',
        borderWidths: ALL_SIDES_BORDER,
        thickBorderEdges: [],
        centeredMaxWidthPx: LIGHTBOX_MAX_WIDTH_PX,
        closeButtonInset: null,
        locateTrigger: (page) => page.getByRole('button', { name: '아키텍처 갤러리', exact: true }),
        locateOverlay: (page) => page.getByRole('dialog', { name: LIGHTBOX_DIALOG_NAME }),
        locateBackdrop: (page) => page.locator(SLOT.DIALOG_OVERLAY),
        locateFooter: null,
        waitUntilReady: waitForLightboxImage,
    },
    LOG_FEED_LIGHTBOX: {
        id: 'log-feed-lightbox',
        title: 'LogFeed 첨부 이미지 ImageLightbox',
        path: ROUTE_PATH.TECH_BLOG,
        viewports: VIEWPORTS,
        surfaceSlot: 'dialog-content',
        borderWidths: ALL_SIDES_BORDER,
        thickBorderEdges: [],
        centeredMaxWidthPx: LIGHTBOX_MAX_WIDTH_PX,
        closeButtonInset: null,
        locateTrigger: (page) => page.getByRole('button', { name: '마우스 스와이프 관성 감쇠 및 휠 가로 변환 파이프라인 크게 보기', exact: true }),
        locateOverlay: (page) => page.getByRole('dialog', { name: LIGHTBOX_DIALOG_NAME }),
        locateBackdrop: (page) => page.locator(SLOT.DIALOG_OVERLAY),
        locateFooter: null,
        waitUntilReady: waitForLightboxImage,
    },
    COMMENT_DELETE_ALERT_DIALOG: {
        id: 'comment-delete-alert-dialog',
        title: '댓글 삭제 AlertDialog',
        path: ROUTE_PATH.TECH_BLOG,
        viewports: VIEWPORTS,
        surfaceSlot: 'alert-dialog-content',
        borderWidths: ALL_SIDES_BORDER,
        thickBorderEdges: [],
        centeredMaxWidthPx: DIALOG_MAX_WIDTH_PX,
        closeButtonInset: null,
        locateTrigger: (page) => page.getByRole('button', { name: '댓글 삭제', exact: true }),
        locateOverlay: (page) => page.getByRole('alertdialog', { name: '댓글 삭제' }),
        locateBackdrop: (page) => page.locator(SLOT.ALERT_DIALOG_OVERLAY),
        locateFooter: (overlay) => overlay.locator(SLOT.ALERT_DIALOG_FOOTER),
        waitUntilReady: null,
    },
    LOG_DELETE_ALERT_DIALOG: {
        id: 'log-delete-alert-dialog',
        title: '로그 삭제 AlertDialog',
        path: ROUTE_PATH.TECH_BLOG,
        viewports: VIEWPORTS,
        surfaceSlot: 'alert-dialog-content',
        borderWidths: ALL_SIDES_BORDER,
        thickBorderEdges: [],
        centeredMaxWidthPx: DIALOG_MAX_WIDTH_PX,
        closeButtonInset: null,
        locateTrigger: (page) => page.getByRole('button', { name: '로그 삭제', exact: true }).first(),
        locateOverlay: (page) => page.getByRole('alertdialog', { name: '로그 삭제' }),
        locateBackdrop: (page) => page.locator(SLOT.ALERT_DIALOG_OVERLAY),
        locateFooter: (overlay) => overlay.locator(SLOT.ALERT_DIALOG_FOOTER),
        waitUntilReady: null,
    },
} as const satisfies Record<string, ModalTarget>

export const MODAL_TARGETS: readonly ModalTarget[] = Object.values(MODAL_TARGET)

/**
 * Lists the modal targets that exist at a viewport. A target is absent where its trigger is not rendered, such as the mobile sidebar sheet from the md breakpoint up.
 * @param viewport - viewport entry from `VIEWPORTS`
 */
export const listModalTargets = (viewport: (typeof VIEWPORTS)[number]) => MODAL_TARGETS.filter((target) => target.viewports.includes(viewport))

/**
 * Opens a modal target on a page that already shows its route and resolves once the surface is open, settled and holds focus.
 * @param page - page showing the route of the target
 * @param target - entry of `MODAL_TARGET`
 * @param activation - how the trigger is activated, keyboard by default
 */
export const openModalTarget = async (page: Page, target: ModalTarget, activation: OverlayActivation = 'keyboard') => {
    const trigger = target.locateTrigger(page)
    const overlay = target.locateOverlay(page)
    const backdrop = target.locateBackdrop?.(page)

    await expect(trigger).toHaveCount(1)
    await openOverlay(page, { trigger, overlay, backdrop, activation })
    await target.waitUntilReady?.(overlay)

    return { trigger, overlay }
}
