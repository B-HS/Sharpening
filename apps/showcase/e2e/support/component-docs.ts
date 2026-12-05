import { expect, type Locator, type Page } from '@playwright/test'
import { COMPONENT_DOCS } from '../../src/entities/component-doc/component-doc.generated'
import { COMPONENTS_PATH, toRouteId } from './constants'

export const COMPONENT_DOC_COUNT = 81
export const COMPONENT_CATEGORY_COUNT = 6

export const COMPONENT_DOC_SLOT = {
    SHELL: '[data-slot="component-doc-shell"]',
    NAV: '[data-slot="component-doc-nav"]',
    DOC: 'article[data-slot="component-doc"]',
    HEAD: '[data-slot="component-doc-head"]',
    ANCHORS: 'nav[data-slot="component-doc-anchors"]',
    SECTION: 'section[data-slot="component-doc-section"]',
    STAGE: '[data-slot="component-doc-stage"]',
    EXPORT: '[data-slot="component-doc-export"]',
    PROPS_TABLE: '[data-slot="component-doc-props-table"]',
    PAGER: 'nav[data-slot="component-doc-pager"]',
    POSITION: '[data-slot="component-doc-position"]',
    OVERVIEW: '[data-slot="component-doc-overview"]',
    CATEGORY: 'section[data-slot="component-doc-category"]',
    CARD: 'a[data-slot="component-doc-card"]',
    CODE_BLOCK: '[data-slot="code-block"]',
    TOC_ITEM: 'button[data-bscroll-toc]',
} as const

export const STAGE_READY_STATE = 'ready'
export const PREVIEW_TAB_NAME = '미리보기'
export const CODE_TAB_NAME = '코드'
export const PACKAGE_IMPORT_PREFIX = '@sharpening/shadcn/'
export const SIDEBAR_SEARCH_NAME = '컴포넌트 이름 검색'
export const MOBILE_LIST_TRIGGER_NAME = '컴포넌트 목록 열기'
export const PREVIOUS_CELL_LABEL = '이전 컴포넌트'
export const NEXT_CELL_LABEL = '다음 컴포넌트'

const SECTION_ORDER = [
    'preview',
    'installation',
    'description',
    'usage',
    'accessibility',
    'props',
    'variants',
    'slots',
    'examples',
    'history',
] as const

const readExpectedSections = (doc: (typeof COMPONENT_DOCS)[number]) =>
    SECTION_ORDER.filter((section) => {
        if (section === 'usage' || section === 'accessibility') {
            return doc.content !== null
        }

        if (section === 'variants') {
            return doc.variants.length > 0
        }

        return true
    })

export const COMPONENT_DOC_PAGES = COMPONENT_DOCS.map((doc, index) => ({
    slug: doc.slug,
    name: doc.name,
    path: `${COMPONENTS_PATH}/${doc.slug}`,
    routeId: toRouteId(`${COMPONENTS_PATH}/${doc.slug}`),
    position: index + 1,
    category: doc.category,
    sections: readExpectedSections(doc),
    demoSource: doc.demo?.source ?? null,
    propTables: doc.exports
        .filter((entry) => entry.kind === 'component' && entry.props.length > 0)
        .map((entry) => ({ exportName: entry.name, rowCount: entry.props.length })),
}))

export const COMPONENT_CATEGORIES = COMPONENT_DOC_PAGES.reduce<readonly (typeof COMPONENT_DOC_PAGES)[number]['category'][]>(
    (categories, page) => (categories.some((category) => category.id === page.category.id) ? categories : [...categories, page.category]),
    [],
)

/**
 * Finds the documentation page entry of a component by its slug and fails the test when the generated data has no such component.
 * @param slug - component slug as it appears in `/components/<slug>`
 */
export const findComponentDocPage = (slug: string) => {
    const docPage = COMPONENT_DOC_PAGES.find((candidate) => candidate.slug === slug)

    if (!docPage) {
        throw new Error(`생성 데이터에 ${slug} 컴포넌트 문서가 없습니다.`)
    }

    return docPage
}

const SEARCH_SEPARATOR_PATTERN = /[\s-]+/g

/**
 * Normalizes a sidebar search text the way the documentation sidebar does: lower case with whitespace and hyphens removed.
 * @param value - raw query, component name or slug
 */
export const normalizeComponentSearchText = (value: string) => value.toLowerCase().replace(SEARCH_SEPARATOR_PATTERN, '')

const PROBLEM_CONSOLE_TYPES: readonly string[] = ['error', 'warning']

/**
 * Starts recording everything that signals a broken page load from now on: console errors and warnings (React reports hydration
 * mismatches there), uncaught page errors, failed requests and responses with an error status. Call it before navigating.
 * @param page - page whose events are recorded
 */
export const recordPageProblems = (page: Page) => {
    const problems: string[] = []

    page.on('console', (message) => {
        if (PROBLEM_CONSOLE_TYPES.includes(message.type())) {
            problems.push(`console.${message.type()}: ${message.text()}`)
        }
    })
    page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`))
    page.on('requestfailed', (request) => problems.push(`requestfailed: ${request.url()} ${request.failure()?.errorText ?? ''}`))
    page.on('response', (response) => {
        if (!response.ok() && response.status() >= 400) {
            problems.push(`response ${response.status()}: ${response.url()}`)
        }
    })

    return problems
}

/**
 * Reads the horizontal overflow of the documentation stage, the width its content spills past its own padding box.
 * @param page - page showing a component documentation page
 */
export const readStageOverflow = async (page: Page) => {
    const stage = page.locator(COMPONENT_DOC_SLOT.STAGE)
    await expect(stage).toHaveCount(1)

    return stage.evaluate((element) => element.scrollWidth - element.clientWidth)
}

/**
 * Resolves a design token to the color string the browser computes for it, through a fresh probe element so the value follows the
 * active preset and color space exactly as computed styles of real elements report it.
 * @param page - page whose root carries the preset
 * @param token - custom property name such as `--sp-destructive`
 */
export const readTokenColor = (page: Page, token: string) =>
    page.evaluate((name) => {
        const probe = document.createElement('span')
        probe.style.color = `var(${name})`
        document.body.append(probe)
        const color = getComputedStyle(probe).color
        probe.remove()

        return color
    }, token)

/**
 * Lists the ellipsis-truncated text elements inside a container whose glyphs are cut vertically, which happens when a truncated
 * label keeps `leading-none` and descenders such as g, p or y overflow its one-line box. Visually hidden helpers are skipped.
 * @param locator - container whose descendants are scanned
 */
export const readVerticallyClippedEllipsisTexts = (locator: Locator) =>
    locator.evaluate((root) =>
        Array.from(root.querySelectorAll('*')).flatMap((element) => {
            const style = getComputedStyle(element)
            const rect = element.getBoundingClientRect()
            const text = element.textContent?.trim() ?? ''
            const isClipped = style.textOverflow === 'ellipsis' && style.overflowY !== 'visible' && element.scrollHeight > element.clientHeight

            return isClipped && rect.height > 1 && text !== '' ? [`${text} ${element.scrollHeight}>${element.clientHeight}`] : []
        }),
    )
