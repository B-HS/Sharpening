import { readFileSync } from 'node:fs'
import path from 'node:path'
import { expect, test, type Locator } from '@playwright/test'
import { recordPageProblems } from '../support/component-docs'
import { E2E_BASE_URL, ROUTE_PATH, SLOT, VIEWPORT } from '../support/constants'
import { gotoStable } from '../support/navigation'
import { applyViewport } from '../support/viewport'

const REPOSITORY_ROOT = path.resolve(__dirname, '..', '..', '..', '..')
const SKILLS_MANIFEST_PATH = path.join(REPOSITORY_ROOT, 'distribution', 'skills', 'skills.json')
const ROOT_PACKAGE_PATH = path.join(REPOSITORY_ROOT, 'package.json')
const PAGES_SITE_URL = 'https://b-hs.github.io/Sharpening'
const INSTALL_COMMAND = `curl -fsSL ${PAGES_SITE_URL}/install.sh | sh`
const BUNDLE_FILE_URLS = ['install.sh', 'sharpening-skills.zip', 'sharpening-skills.zip.sha256', 'manifest.json'].map(
    (fileName) => `${PAGES_SITE_URL}/${fileName}`,
)
const COMMAND_URL_PATTERN = /https?:\/\/[^\s|]+/g
const PAGE_TITLE = 'Skills 설치 | Sharpening'
const PAGE_HEADING = 'AI 코딩 도구용 Sharpening skills'
const SKILLS_LINK_NAME = 'Skills 설치'
const COPY_BUTTON_NAME = '코드 복사'
const COPIED_BUTTON_NAME = '코드 복사 완료'
const COPIED_TOAST_TEXT = '코드를 클립보드에 복사했습니다.'
const CODE_BLOCK_SELECTOR = '[data-slot="code-block"]'
const PAGE_CURRENT_VALUE = 'page'
const SECTION = {
    INSTALL: 'section#skills-install',
    INCLUDED: 'section#skills-included',
    FILES: 'section#skills-files',
} as const

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)

const readJsonFile = (filePath: string): unknown => JSON.parse(readFileSync(filePath, 'utf8'))

const readBundledSkills = () => {
    const manifest = readJsonFile(SKILLS_MANIFEST_PATH)

    if (!isRecord(manifest) || !Array.isArray(manifest.skills)) {
        throw new Error(`skills 목록을 읽지 못했습니다: ${SKILLS_MANIFEST_PATH}`)
    }

    return manifest.skills.map((skill: unknown) => {
        if (
            !isRecord(skill) ||
            typeof skill.name !== 'string' ||
            typeof skill.title !== 'string' ||
            typeof skill.summary !== 'string' ||
            !Array.isArray(skill.references)
        ) {
            throw new Error(`skill 항목의 형식이 다릅니다: ${SKILLS_MANIFEST_PATH}`)
        }

        return { name: skill.name, title: skill.title, summary: skill.summary, referenceCount: skill.references.length }
    })
}

const readRootVersion = () => {
    const rootPackage = readJsonFile(ROOT_PACKAGE_PATH)

    if (!isRecord(rootPackage) || typeof rootPackage.version !== 'string') {
        throw new Error(`루트 package.json 의 version 을 읽지 못했습니다: ${ROOT_PACKAGE_PATH}`)
    }

    return rootPackage.version
}

const BUNDLED_SKILLS = readBundledSkills()
const BUNDLE_VERSION = readRootVersion()

const readCodeBlockTexts = (scope: Locator) =>
    scope
        .locator(`${CODE_BLOCK_SELECTOR} pre`)
        .evaluateAll((elements) => elements.map((element) => (element instanceof HTMLElement ? element.innerText : '')))

for (const viewport of [VIEWPORT.MOBILE, VIEWPORT.DESKTOP]) {
    test.describe(`skills 설치 안내 ${viewport.id}`, () => {
        applyViewport(viewport)

        test(`${ROUTE_PATH.SKILLS} 가 skills.json 의 skill 과 루트 버전, 배포 주소의 설치 명령과 파일 링크를 그리고 페이지 문제가 없다`, async ({
            page,
        }) => {
            const problems = recordPageProblems(page)
            await gotoStable(page, ROUTE_PATH.SKILLS)

            await expect(page).toHaveTitle(PAGE_TITLE)
            await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
            await expect(page.getByRole('heading', { level: 1 })).toHaveText(PAGE_HEADING)

            expect(await readCodeBlockTexts(page.locator(SECTION.INSTALL))).toEqual([INSTALL_COMMAND])

            expect(BUNDLED_SKILLS.length).toBeGreaterThan(0)
            const skillItems = page.locator(SECTION.INCLUDED).locator('li')
            await expect(skillItems).toHaveCount(BUNDLED_SKILLS.length)
            expect(
                await skillItems.evaluateAll((items) =>
                    items.map((item) => ({
                        title: item.querySelector('h3')?.textContent ?? '',
                        name: item.querySelector('code')?.textContent ?? '',
                        summary: item.querySelector('p[lang="en"]')?.textContent ?? '',
                        referenceNote: item.querySelector('p:last-child')?.textContent ?? '',
                    })),
                ),
            ).toEqual(
                BUNDLED_SKILLS.map((skill) => ({
                    title: skill.title,
                    name: skill.name,
                    summary: skill.summary,
                    referenceNote: `함께 든 문서 사본 ${skill.referenceCount}개`,
                })),
            )

            await expect(page.locator('main').getByText(`v${BUNDLE_VERSION}`, { exact: true })).toHaveCount(2)

            const fileLinks = page.locator(SECTION.FILES).getByRole('link')
            expect(await fileLinks.evaluateAll((links) => links.map((link) => link.getAttribute('href')))).toEqual(BUNDLE_FILE_URLS)

            const commandUrlsByBlock = (await readCodeBlockTexts(page.locator('main'))).map((text) => text.match(COMMAND_URL_PATTERN) ?? [])
            expect(commandUrlsByBlock.length).toBeGreaterThan(1)
            expect(commandUrlsByBlock.filter((urls) => urls.length === 0)).toEqual([])
            expect(commandUrlsByBlock.flat().filter((url) => !BUNDLE_FILE_URLS.includes(url))).toEqual([])
            expect(problems).toEqual([])
        })

        test(`${ROUTE_PATH.SKILLS} 설치 명령의 복사 버튼이 배포 주소의 설치 명령을 클립보드에 넣고 완료 상태와 토스트를 보인다`, async ({
            page,
            context,
        }) => {
            await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: E2E_BASE_URL })
            await gotoStable(page, ROUTE_PATH.SKILLS)

            const codeBlockCount = await page.locator(`main ${CODE_BLOCK_SELECTOR}`).count()
            expect(codeBlockCount).toBeGreaterThan(1)
            await expect(page.locator('main').getByRole('button', { name: COPY_BUTTON_NAME, exact: true })).toHaveCount(codeBlockCount)

            const installSection = page.locator(SECTION.INSTALL)
            await installSection.getByRole('button', { name: COPY_BUTTON_NAME, exact: true }).click()

            await expect(installSection.getByRole('button', { name: COPIED_BUTTON_NAME, exact: true })).toHaveCount(1)
            await expect(page.locator(SLOT.TOAST).filter({ hasText: COPIED_TOAST_TEXT })).toBeVisible()
            expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(INSTALL_COMMAND)
        })
    })
}

test.describe(`skills 설치 안내 진입 ${VIEWPORT.DESKTOP.id}`, () => {
    applyViewport(VIEWPORT.DESKTOP)

    test(`헤더의 ${SKILLS_LINK_NAME} 셀을 누르면 ${ROUTE_PATH.SKILLS} 로 이동하고 그 셀이 현재 위치가 된다`, async ({ page }) => {
        await gotoStable(page, ROUTE_PATH.HOME)
        const headerLink = page.locator(SLOT.SITE_NAV).getByRole('link', { name: SKILLS_LINK_NAME, exact: true })
        await expect(headerLink).toBeVisible()
        await expect(headerLink).not.toHaveAttribute('aria-current')

        await headerLink.click()

        await expect(page).toHaveURL(`${E2E_BASE_URL}${ROUTE_PATH.SKILLS}`)
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(PAGE_HEADING)
        await expect(headerLink).toHaveAttribute('aria-current', PAGE_CURRENT_VALUE)
    })
})

test.describe(`skills 설치 안내 진입 ${VIEWPORT.MOBILE.id}`, () => {
    applyViewport(VIEWPORT.MOBILE)

    test(`헤더 셀이 숨는 폭에서는 메인의 ${SKILLS_LINK_NAME} 버튼으로 ${ROUTE_PATH.SKILLS} 에 들어간다`, async ({ page }) => {
        await gotoStable(page, ROUTE_PATH.HOME)
        await expect(page.locator(SLOT.SITE_NAV).getByRole('link', { name: SKILLS_LINK_NAME, exact: true })).toBeHidden()

        const homeLink = page.locator('main').getByRole('link', { name: SKILLS_LINK_NAME, exact: true })
        await expect(homeLink).toBeVisible()
        await homeLink.click()

        await expect(page).toHaveURL(`${E2E_BASE_URL}${ROUTE_PATH.SKILLS}`)
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(PAGE_HEADING)
    })
})
