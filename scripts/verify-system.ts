import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { findFixedLabels } from './lib/fixed-labels'
import { isRecord } from './lib/is-record'
import { hasUseClientDirective } from './lib/use-client-directive'

const CURRENT_FILE = fileURLToPath(import.meta.url)
const ROOT_DIR = path.resolve(path.dirname(CURRENT_FILE), '..')

const FORBIDDEN_CLASSES = [
    /\brounded-(?:md|lg|xl|2xl|3xl)\b/,
    /\bfont-(?:bold|extrabold|black)\b/,
    /\bhover:border-foreground\b/,
    /\bfocus-visible:ring-[2-9]\b/,
] as const

const FORBIDDEN_CODE_PATTERNS = [/\bfunction\s+[A-Za-z_]/, /\buseCallback\b/, /\buseMemo\b/] as const

const RAW_RADIX_REEXPORT_PATTERN = /export\s+const\s+\w+\s*=\s*Radix\w+\./

const NATIVE_SOURCE_DIRECTORIES = ['components', 'styles', 'theme', 'scripts', 'tests'] as const

const SCROLLBAR_TOC_SOURCE_DIRECTORIES = ['src', 'tests', 'scripts'] as const

/**
 * Scans TypeScript/TSX source for disallowed line (`//`) or non-JSDoc block (`/*`) comments while ignoring string and template literals.
 */
export const hasDisallowedCodeComment = (source: string) => {
    let cursor = 0
    const total = source.length

    while (cursor < total) {
        const current = source[cursor]
        const next = source[cursor + 1]

        if (current === "'" || current === '"' || current === '`') {
            const quote = current
            cursor += 1

            while (cursor < total) {
                if (source[cursor] === '\\') {
                    cursor += 2
                    continue
                }
                if (source[cursor] === quote) {
                    cursor += 1
                    break
                }
                cursor += 1
            }
            continue
        }

        if (current === '/' && next === '/') {
            const prevChar = cursor > 0 ? source[cursor - 1] : ''
            if (prevChar === ':') {
                cursor += 2
                continue
            }

            const lineRest = source.slice(cursor, source.indexOf('\n', cursor) === -1 ? total : source.indexOf('\n', cursor))
            if (lineRest.startsWith('/// <reference')) {
                cursor += lineRest.length
                continue
            }

            return true
        }

        if (current === '/' && next === '*') {
            const isJsDoc = source[cursor + 2] === '*' && source[cursor + 3] !== '/'
            const closingIndex = source.indexOf('*/', cursor + 2)

            if (!isJsDoc) {
                return true
            }

            cursor = closingIndex === -1 ? total : closingIndex + 2
            continue
        }

        cursor += 1
    }

    return false
}

const collectFiles = async (dir: string, extensions: readonly string[]): Promise<readonly string[]> => {
    const entries = await readdir(dir, { withFileTypes: true })
    const nested = await Promise.all(
        entries.map(async (entry) => {
            const fullPath = path.join(dir, entry.name)

            if (entry.isDirectory()) {
                if (entry.name === 'node_modules' || entry.name === '.next') {
                    return []
                }

                return collectFiles(fullPath, extensions)
            }

            return extensions.some((ext) => entry.name.endsWith(ext)) ? [fullPath] : []
        }),
    )

    return nested.flat()
}

const stripQuotedLiterals = (source: string) => source.replace(/(["'`])(?:\\.|(?!\1)[\s\S])*\1/g, "''")

const countExportedValues = (content: string) => Array.from(stripQuotedLiterals(content).matchAll(/^export\s+const\s+[A-Z]\w*/gm)).length

/**
 * Audits tokens, CSS layers, shadcn components, Next.js RSC/FSD invariants, and documentation links.
 */
export const verifySharpeningSystem = async () => {
    const registryRaw = await readFile(path.join(ROOT_DIR, 'packages', 'shadcn', 'registry.json'), 'utf8')
    const registryParsed: unknown = JSON.parse(registryRaw)
    const registryItems = isRecord(registryParsed) && Array.isArray(registryParsed.items) ? registryParsed.items : []
    const componentNames = registryItems
        .filter((item): item is { name: string } => isRecord(item) && typeof item.name === 'string')
        .map((item) => item.name)

    const [
        componentFiles,
        internalFiles,
        libFiles,
        showcaseFiles,
        nativeFileGroups,
        scrollbarTocFileGroups,
        e2eFiles,
        catalogContent,
        themeCssContent,
    ] = await Promise.all([
        collectFiles(path.join(ROOT_DIR, 'packages', 'shadcn', 'components'), ['.tsx']),
        collectFiles(path.join(ROOT_DIR, 'packages', 'shadcn', 'internal'), ['.ts', '.tsx']),
        collectFiles(path.join(ROOT_DIR, 'packages', 'shadcn', 'lib'), ['.ts', '.tsx']),
        collectFiles(path.join(ROOT_DIR, 'apps', 'showcase', 'src'), ['.ts', '.tsx']),
        Promise.all(
            NATIVE_SOURCE_DIRECTORIES.map((directory) => collectFiles(path.join(ROOT_DIR, 'packages', 'native', directory), ['.ts', '.tsx'])),
        ),
        Promise.all(
            SCROLLBAR_TOC_SOURCE_DIRECTORIES.map((directory) => collectFiles(path.join(ROOT_DIR, 'packages', 'scrollbar-toc', directory), ['.ts'])),
        ),
        collectFiles(path.join(ROOT_DIR, 'apps', 'showcase', 'e2e'), ['.ts']),
        readFile(path.join(ROOT_DIR, 'docs', 'components', 'CATALOG.md'), 'utf8'),
        readFile(path.join(ROOT_DIR, 'packages', 'shadcn', 'theme.css'), 'utf8'),
    ])
    const nativeFiles = nativeFileGroups.flat()
    const scrollbarTocFiles = scrollbarTocFileGroups.flat()

    const actualSlugs = new Set(componentFiles.map((filePath) => path.basename(filePath, '.tsx')))
    const showcaseJoined = (await Promise.all(showcaseFiles.map((filePath) => readFile(filePath, 'utf8')))).join('\n')

    const missingRegistryErrors = componentNames
        .filter((name) => !actualSlugs.has(name))
        .map((name) => `레지스트리 컴포넌트 누락: packages/shadcn/components/${name}.tsx`)

    const unusedShowcaseErrors = componentNames
        .filter((name) => !showcaseJoined.includes(`@shared/ui/${name}`))
        .map((name) => `시안 앱 미사용 컴포넌트: @shared/ui/${name}`)

    const missingCatalogErrors = componentNames
        .filter((name) => !catalogContent.includes(`\`${name}\``))
        .map((name) => `문서 카탈로그 누락 컴포넌트: ${name}`)

    const themeErrors = [
        !themeCssContent.includes("@source './components'") ? 'packages/shadcn/theme.css에 @source ./components 누락' : null,
        themeCssContent.includes("@import 'tailwindcss'") ? 'packages/shadcn/theme.css에 중복 @import tailwindcss 금지' : null,
    ].filter((msg): msg is string => msg !== null)

    const tsTargets = [
        ...componentFiles,
        ...internalFiles,
        ...libFiles,
        ...showcaseFiles,
        ...nativeFiles,
        ...scrollbarTocFiles,
        ...e2eFiles,
        path.join(ROOT_DIR, 'apps', 'showcase', 'playwright.config.ts'),
    ]
    const tsFileErrors = (
        await Promise.all(
            tsTargets.map(async (filePath) => {
                const content = await readFile(filePath, 'utf8')
                const rel = path.relative(ROOT_DIR, filePath)
                const localErrors: string[] = []

                const forbiddenClassError = FORBIDDEN_CLASSES.filter((pattern) => pattern.test(content)).map(
                    (pattern) => `금지 디자인 클래스 발견 (${pattern.source}): ${rel}`,
                )
                const forbiddenCodeError = FORBIDDEN_CODE_PATTERNS.filter((pattern) => pattern.test(content)).map(
                    (pattern) => `금지 코드 패턴 발견 (${pattern.source}): ${rel}`,
                )

                const commentError = hasDisallowedCodeComment(content) ? [`금지 코드/JSX 주석 발견: ${rel}`] : []

                const fixedLabelErrors = rel.startsWith('packages/shadcn/')
                    ? findFixedLabels(content, filePath).map(
                          ({ text, line }) =>
                              `고정 문구 발견 (lib/labels.ts 의 SharpeningLabels 에 이름을 더해 labels 로 받기): ${rel}:${line} ${text}`,
                      )
                    : []

                const radixError =
                    rel.startsWith('packages/shadcn/components/') && RAW_RADIX_REEXPORT_PATTERN.test(content)
                        ? [`원시 Radix 점 표기 재export 금지 (FC + data-slot 래핑 필수): ${rel}`]
                        : []

                if (rel === 'packages/shadcn/components/resizable.tsx' && (/\bw-(?:1|0\.5)\b/.test(content) || !/\bw-px\b/.test(content))) {
                    localErrors.push('ResizableSplit 분할 핸들은 단일 1px(w-px)만 허용 (w-0.5, w-1 금지): packages/shadcn/components/resizable.tsx')
                }

                if (
                    rel.startsWith('packages/shadcn/components/') &&
                    /focus-(?:visible|within):border-ring[^\n'"]*focus-(?:visible|within):ring-1(?!\s+focus-(?:visible|within):ring-inset)/.test(
                        content,
                    )
                ) {
                    localErrors.push(`포커스 아웃라인 2px 중첩 금지 (border-ring 단독 1px 또는 무보더 ring-inset만 허용): ${rel}`)
                }

                if (rel === 'packages/shadcn/components/toast.tsx' && !content.includes('flex-row items-center')) {
                    localErrors.push('Toaster 아이콘+본문 수평 중앙 정렬(flex-row items-center) 누락: packages/shadcn/components/toast.tsx')
                }

                if (
                    rel === 'packages/shadcn/components/tabs.tsx' &&
                    (!content.includes('px-0') ||
                        !content.includes('group-data-[variant=fitted]/tabs-list:last:border-r-0') ||
                        /\s+last:border-r-0/.test(content) ||
                        content.includes('inset_0_-2px') ||
                        /\bpx-[1-9]/.test(content.split('TabsTrigger')[0] ?? ''))
                ) {
                    localErrors.push(
                        'Tabs 불변식 위반 (px-0, variant=bar/fitted 맥락별 말단 보더 분기, 1px 활성 막대 필수): packages/shadcn/components/tabs.tsx',
                    )
                }

                if (
                    rel === 'packages/shadcn/components/button.tsx' &&
                    (!content.includes('leading-none') || !content.includes("bar: 'h-full rounded-none border-0"))
                ) {
                    localErrors.push('Button 불변식 위반 (leading-none 및 이중 보더 방지용 bar border-0 필수): packages/shadcn/components/button.tsx')
                }

                if (rel === 'packages/shadcn/components/item.tsx' && !content.includes('last:border-b-0')) {
                    localErrors.push('Item 이중 보더 방지(last:border-b-0) 누락: packages/shadcn/components/item.tsx')
                }

                if (
                    rel === 'apps/showcase/src/widgets/theme-bar/theme-bar.tsx' &&
                    (!content.includes('sticky top-0') ||
                        !content.includes('h-header-mobile') ||
                        /\bborder-[yt]\b/.test(content) ||
                        !content.includes('overflow-y-hidden'))
                ) {
                    localErrors.push(
                        '최상단 헤더 불변식 위반 (sticky top-0, h-header-mobile, border-b 전용, 가로 스크롤 overflow-y-hidden 필수): apps/showcase/src/widgets/theme-bar/theme-bar.tsx',
                    )
                }

                if (rel === 'apps/showcase/src/app/layout.tsx' && !content.includes("data-scroll-behavior='smooth'")) {
                    localErrors.push('Next.js 16 scroll-behavior 경고 방지용 data-scroll-behavior=smooth 누락: apps/showcase/src/app/layout.tsx')
                }

                if (
                    (rel === 'packages/shadcn/components/sidebar.tsx' ||
                        rel === 'apps/showcase/src/features/paas-console/console-shell.client.tsx') &&
                    !content.includes('h-sub-bar')
                ) {
                    localErrors.push(`2단 헤더와 좌측 사이드바 헤더 공통 높이(h-sub-bar) 누락: ${rel}`)
                }

                const isServerOnlyTarget =
                    (rel.startsWith('apps/showcase/src/app/') && (rel.endsWith('page.tsx') || rel.endsWith('layout.tsx'))) ||
                    rel.startsWith('apps/showcase/src/widgets/')

                const serverBoundaryError =
                    isServerOnlyTarget && hasUseClientDirective(content)
                        ? [`서버 컴포넌트 경계 위반 (페이지/레이아웃/위젯 최상위 use client 금지): ${rel}`]
                        : []

                const isShowcaseClientModule =
                    (rel.startsWith('apps/showcase/src/features/') || rel.startsWith('apps/showcase/src/shared/')) && hasUseClientDirective(content)

                const clientNamingError =
                    isShowcaseClientModule && !rel.endsWith('.client.tsx') && !rel.endsWith('.client.ts')
                        ? [`클라이언트 파일 네이밍 위반 (*.client.tsx 필수): ${rel}`]
                        : []

                const isSfcTarget = rel.startsWith('apps/showcase/src/widgets/') || rel.startsWith('apps/showcase/src/features/')
                const sfcError =
                    isSfcTarget && countExportedValues(content) > 1
                        ? [`FSD 1파일 1컴포넌트(SFC) 위반 (${countExportedValues(content)}개 export): ${rel}`]
                        : []

                return [
                    ...localErrors,
                    ...forbiddenClassError,
                    ...forbiddenCodeError,
                    ...commentError,
                    ...fixedLabelErrors,
                    ...radixError,
                    ...serverBoundaryError,
                    ...clientNamingError,
                    ...sfcError,
                ]
            }),
        )
    ).flat()

    const cssFiles = [
        ...(await collectFiles(path.join(ROOT_DIR, 'packages', 'css'), ['.css'])),
        path.join(ROOT_DIR, 'packages', 'shadcn', 'theme.css'),
        path.join(ROOT_DIR, 'apps', 'showcase', 'src', 'app', 'globals.css'),
    ]

    const cssErrors = (
        await Promise.all(
            cssFiles.map(async (filePath) => {
                const content = await readFile(filePath, 'utf8')
                const rel = path.relative(ROOT_DIR, filePath)
                const commentIssue = content.includes('/*') ? [`금지 CSS 주석 발견: ${rel}`] : []

                const layerIssue =
                    (rel === 'packages/css/reset.css' && !content.includes('@layer base')) ||
                    ((rel === 'packages/css/layout.css' || rel === 'packages/css/components.css') && !content.includes('@layer components'))
                        ? [`CSS 캐스케이드 @layer 선언 누락: ${rel}`]
                        : []

                return [...commentIssue, ...layerIssue]
            }),
        )
    ).flat()

    const tokensCatalogRaw = await readFile(path.join(ROOT_DIR, 'docs', 'tokens.json'), 'utf8')
    const tokensParsed: unknown = JSON.parse(tokensCatalogRaw)
    const invariants = isRecord(tokensParsed) && isRecord(tokensParsed.invariants) ? tokensParsed.invariants : {}
    const maxFontWeight = typeof invariants.maxFontWeight === 'number' ? invariants.maxFontWeight : 999
    const surfaceShadow = typeof invariants.surfaceShadow === 'string' ? invariants.surfaceShadow : ''

    const tokenErrors = [
        maxFontWeight > 600 ? `굵기 상한 위반: ${maxFontWeight}` : null,
        surfaceShadow !== 'none' ? `표면 무그림자 불변식 위반: ${surfaceShadow}` : null,
    ].filter((msg): msg is string => msg !== null)

    const llmsContent = await readFile(path.join(ROOT_DIR, 'docs', 'llms.txt'), 'utf8')
    const indexedDocs = Array.from(llmsContent.matchAll(/^- `([^`]+)`:/gm), (match) => match[1])

    const docErrors = (
        await Promise.all(
            indexedDocs.map(async (docRelPath) => {
                try {
                    await readFile(path.join(ROOT_DIR, docRelPath), 'utf8')
                    return null
                } catch {
                    return `docs/llms.txt에 등록된 문서 누락: ${docRelPath}`
                }
            }),
        )
    ).filter((msg): msg is string => msg !== null)

    const errors = [
        ...missingRegistryErrors,
        ...unusedShowcaseErrors,
        ...missingCatalogErrors,
        ...themeErrors,
        ...tsFileErrors,
        ...cssErrors,
        ...tokenErrors,
        ...docErrors,
    ]

    return {
        totalComponents: componentNames.length,
        checkedTsFiles: tsTargets.length,
        checkedCssFiles: cssFiles.length,
        checkedDocFiles: indexedDocs.length,
        errors,
    }
}

if (import.meta.main) {
    const summary = await verifySharpeningSystem()

    if (summary.errors.length > 0) {
        console.error(summary.errors.join('\n'))
        process.exit(1)
    }

    console.log(
        `Sharpening 검증 통과: 컴포넌트 ${summary.totalComponents}종, TS/TSX ${summary.checkedTsFiles}개, CSS ${summary.checkedCssFiles}개, 문서 ${summary.checkedDocFiles}개, 위반 0건`,
    )
}
