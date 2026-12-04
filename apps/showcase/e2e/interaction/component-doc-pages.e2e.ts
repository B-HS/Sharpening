import { expect, test, type Page } from '@playwright/test'
import {
    CODE_TAB_NAME,
    COMPONENT_DOC_COUNT,
    COMPONENT_DOC_PAGES,
    COMPONENT_DOC_SLOT,
    PACKAGE_IMPORT_PREFIX,
    PREVIEW_TAB_NAME,
    readStageOverflow,
    readVerticallyClippedEllipsisTexts,
    recordPageProblems,
    STAGE_READY_STATE,
} from '../support/component-docs'
import { VIEWPORT } from '../support/constants'
import { readDocumentOverflow, readHangulMidWordBreaks } from '../support/geometry'
import { gotoStable } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const OK_STATUS = 200
const PAGE_VIEWPORTS = [VIEWPORT.MOBILE, VIEWPORT.DESKTOP] as const
const IMPORT_SPECIFIER_PATTERN = /^(?:import\b[^\n]*|\}) from '([^']+)'$/gm
const APP_ALIAS_PATTERN = /^@(app|widgets|features|entities|shared)\//
const RELATIVE_IMPORT_PREFIX = '.'
const SELECTED_TAB_STATE = 'active'
const BLANK_CODE_LINE_TEXT = ' '

const readSectionOrder = (page: Page) =>
    page.locator(COMPONENT_DOC_SLOT.SECTION).evaluateAll((sections) => sections.map((section) => section.getAttribute('data-section') ?? ''))

const readPropTables = (page: Page) =>
    page.locator(COMPONENT_DOC_SLOT.EXPORT).evaluateAll(
        (articles, tableSelector) =>
            articles.flatMap((article) => {
                const table = article.querySelector(tableSelector)

                return table ? [{ exportName: article.getAttribute('data-export') ?? '', rowCount: table.querySelectorAll('tbody tr').length }] : []
            }),
        COMPONENT_DOC_SLOT.PROPS_TABLE,
    )

const readPreviewCodeLines = (page: Page) =>
    page
        .locator(`${COMPONENT_DOC_SLOT.SECTION}[data-section="preview"] ${COMPONENT_DOC_SLOT.CODE_BLOCK} pre code > div`)
        .evaluateAll((lines) => lines.map((line) => line.lastElementChild?.textContent ?? ''))

test('컴포넌트 문서 생성 데이터는 81종을 담는다', () => {
    expect(COMPONENT_DOC_PAGES).toHaveLength(COMPONENT_DOC_COUNT)
    expect(new Set(COMPONENT_DOC_PAGES.map((docPage) => docPage.slug)).size).toBe(COMPONENT_DOC_COUNT)
})

for (const viewport of PAGE_VIEWPORTS) {
    test.describe(`컴포넌트 문서 페이지 ${viewport.id}`, () => {
        applyViewport(viewport)

        for (const docPage of COMPONENT_DOC_PAGES) {
            test(`${docPage.path} 문서가 오류 없이 열리고 섹션 · props 표 · 데모 코드가 생성 데이터와 일치하며 넘침 · 글자 잘림 · 한글 단어 중간 줄바꿈이 없다`, async ({
                page,
            }) => {
                const problems = recordPageProblems(page)
                const response = await gotoStable(page, docPage.path)
                expect(response?.status()).toBe(OK_STATUS)

                await expect(page.locator(COMPONENT_DOC_SLOT.DOC)).toHaveCount(1)
                await expect(page.locator(COMPONENT_DOC_SLOT.HEAD)).toHaveCount(1)
                await expect(page.locator(COMPONENT_DOC_SLOT.HEAD).getByRole('heading', { level: 1 })).toHaveText(docPage.name)
                const stage = page.locator(COMPONENT_DOC_SLOT.STAGE)
                await expect(stage).toHaveCount(1)
                await expect(stage).toHaveAttribute('data-state', STAGE_READY_STATE)

                expect(await readSectionOrder(page)).toEqual(docPage.sections)
                expect(
                    await page
                        .locator(COMPONENT_DOC_SLOT.ANCHORS)
                        .getByRole('link')
                        .evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
                ).toEqual(docPage.sections.map((section) => `#doc-${section}`))
                expect(await readPropTables(page)).toEqual(docPage.propTables)

                expect((await readDocumentOverflow(page)).horizontal).toBe(0)
                expect(await readStageOverflow(page)).toBe(0)
                expect(await readVerticallyClippedEllipsisTexts(page.locator('main'))).toEqual([])
                expect(await readHangulMidWordBreaks(page.locator('main'))).toEqual([])

                expect(docPage.demoSource).not.toBeNull()
                const codeTab = page.getByRole('tab', { name: CODE_TAB_NAME, exact: true })
                await codeTab.click()
                await expect(codeTab).toHaveAttribute('data-state', SELECTED_TAB_STATE)
                const codeLines = await readPreviewCodeLines(page)
                expect(codeLines).toEqual(
                    (docPage.demoSource ?? '')
                        .trimEnd()
                        .split('\n')
                        .map((line) => (line === '' ? BLANK_CODE_LINE_TEXT : line)),
                )

                const importSpecifiers = Array.from(codeLines.join('\n').matchAll(IMPORT_SPECIFIER_PATTERN), (match) => match[1])
                expect(importSpecifiers.filter((specifier) => specifier.startsWith(PACKAGE_IMPORT_PREFIX)).length).toBeGreaterThan(0)
                expect(
                    importSpecifiers.filter((specifier) => APP_ALIAS_PATTERN.test(specifier) || specifier.startsWith(RELATIVE_IMPORT_PREFIX)),
                ).toEqual([])

                await page.getByRole('tab', { name: PREVIEW_TAB_NAME, exact: true }).click()
                await expect(stage).toHaveAttribute('data-state', STAGE_READY_STATE)
                expect(await readStageOverflow(page)).toBe(0)

                expect(problems).toEqual([])
            })
        }
    })
}
