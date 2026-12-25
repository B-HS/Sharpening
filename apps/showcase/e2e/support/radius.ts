import { expect, type Page } from '@playwright/test'
import type { RadiusMode } from '../../src/shared/constants/preset'

export type RadiusToken = 'structure' | 'control' | 'thumb'

export const RADIUS_TOKEN_PX = {
    micro: { structure: 0, control: 2, thumb: 1 },
    sharp: { structure: 0, control: 0, thumb: 0 },
} as const satisfies Record<RadiusMode, Record<RadiusToken, number>>

const RADIUS_TOKEN_VARIABLE = {
    structure: '--sp-radius-structure',
    control: '--sp-radius-control',
    thumb: '--sp-radius-thumb',
} as const satisfies Record<RadiusToken, string>

export const RADIUS_TOKEN_BY_SLOT: Record<string, RadiusToken> = {
    button: 'control',
    badge: 'control',
    input: 'control',
    textarea: 'control',
    checkbox: 'control',
    'radio-group-item': 'control',
    switch: 'control',
    kbd: 'control',
    alert: 'control',
    avatar: 'control',
    bubble: 'control',
    attachment: 'control',
    'input-group': 'control',
    'toggle-group': 'control',
    'popover-trigger': 'control',
    'select-trigger': 'control',
    'switch-thumb': 'thumb',
    'slider-thumb': 'thumb',
    'virtual-scroll-thumb-x': 'thumb',
    'virtual-scroll-thumb-y': 'thumb',
}

export const RADIUS_TOKEN_BY_SLOT_VARIANT: Record<string, RadiusToken> = {
    'typography:code': 'control',
}

const BAR_CELL_SIZES = ['bar', 'bar-sm', 'bar-icon']
const BAR_CELL_VARIANT = 'flush'
const BAR_FIELD_SELECTOR = '[data-slot="input"]:not([data-slot="input-group"] *), [data-slot="select-trigger"]'
const NO_FRAME_WIDTH = '0px'

export const CORNER_COUNT = 4

export type RadiusElement = {
    tag: string
    slot: string
    size: string
    variant: string
    isBarField: boolean
    corners: string[]
}

export const toRadiusCorners = (radiusPx: number) => Array<string>(CORNER_COUNT).fill(`${radiusPx}px`)

/**
 * Reads every rendered element's four computed corner radii.
 * Elements that are not painted (`display: none`, hidden, zero-sized or fully transparent, such as the Radix form mirror inputs) are skipped.
 * An input or select trigger without its own top and bottom frame lines fills a bar as one of its cells and is marked `isBarField`.
 * @param page - page that already navigated to a showcase route
 */
export const readRadiusElements = (page: Page) =>
    page.evaluate(
        ({ barFieldSelector, noFrameWidth }) =>
            [...document.body.querySelectorAll('*')].flatMap((element) => {
                const style = getComputedStyle(element)
                const rect = element.getBoundingClientRect()
                const isPainted =
                    style.display !== 'none' && style.visibility === 'visible' && style.opacity !== '0' && rect.width > 0 && rect.height > 0

                if (!isPainted) {
                    return []
                }

                return [
                    {
                        tag: element.tagName.toLowerCase(),
                        slot: element.getAttribute('data-slot') ?? '',
                        size: element.getAttribute('data-size') ?? '',
                        variant: element.getAttribute('data-variant') ?? '',
                        isBarField:
                            element.matches(barFieldSelector) && style.borderTopWidth === noFrameWidth && style.borderBottomWidth === noFrameWidth,
                        corners: [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius],
                    },
                ]
            }),
        { barFieldSelector: BAR_FIELD_SELECTOR, noFrameWidth: NO_FRAME_WIDTH },
    )

/**
 * Asserts that the cascade resolved the radius tokens on the root element to the values of the given mode.
 * @param page - page that already navigated to a showcase route
 * @param radius - radius mode whose structure, control and thumb tokens are expected
 */
export const expectRadiusTokensResolved = async (page: Page, radius: RadiusMode) => {
    const resolved = await page.evaluate((variables) => {
        const style = getComputedStyle(document.documentElement)
        return Object.fromEntries(Object.entries(variables).map(([token, variable]) => [token, style.getPropertyValue(variable).trim()]))
    }, RADIUS_TOKEN_VARIABLE)

    expect(resolved).toEqual(Object.fromEntries(Object.entries(RADIUS_TOKEN_PX[radius]).map(([token, px]) => [token, `${px}px`])))
}

export const isNonZeroRadius = ({ corners }: RadiusElement) => corners.some((corner) => corner !== '0px')

const toSlotVariantKey = ({ slot, variant }: RadiusElement) => `${slot}:${variant}`

export const isControlSlot = (element: RadiusElement) =>
    Object.hasOwn(RADIUS_TOKEN_BY_SLOT, element.slot) || Object.hasOwn(RADIUS_TOKEN_BY_SLOT_VARIANT, toSlotVariantKey(element))

const isBarCell = ({ size, variant, isBarField }: RadiusElement) => BAR_CELL_SIZES.includes(size) || variant === BAR_CELL_VARIANT || isBarField

const readSlotToken = (element: RadiusElement) =>
    Object.hasOwn(RADIUS_TOKEN_BY_SLOT_VARIANT, toSlotVariantKey(element))
        ? RADIUS_TOKEN_BY_SLOT_VARIANT[toSlotVariantKey(element)]
        : RADIUS_TOKEN_BY_SLOT[element.slot]

export const toExpectedCorners = (radius: RadiusMode, element: RadiusElement) =>
    toRadiusCorners(RADIUS_TOKEN_PX[radius][isBarCell(element) ? 'structure' : readSlotToken(element)])
