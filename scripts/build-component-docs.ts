import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import prettier from 'prettier'
import ts from 'typescript'
import type {
    ComponentDoc,
    ComponentDocCategoryId,
    ComponentDocChange,
    ComponentDocChangeCategory,
    ComponentDocContent,
    ComponentDocDemo,
    ComponentDocExampleId,
    ComponentDocExport,
    ComponentDocGlobalPlacement,
    ComponentDocUsage,
    ComponentDocVariant,
} from '../apps/showcase/src/entities/component-doc/component-doc.type'
import { analyzeModuleImports, readRegistryBuildInput, toPackageName, toRegistryDependency } from './build-registry'
import { collectInlineCodeIdentifiers, parseChangelog, type ChangelogEntry } from './lib/changelog-parser'
import { createComponentProgram, extractComponentApi, type ExtractedBase, type ExtractedExport } from './lib/component-api-extractor'
import { isRecord } from './lib/is-record'
import { isStringArray, isStringRecord } from './lib/json-guards'
import { collectModuleSpecifiers, rewriteModuleSpecifiers } from './lib/module-specifiers'
import { toPosixPath } from './lib/to-posix-path'
import { hasUseClientDirective } from './lib/use-client-directive'

/**
 * Kind of a content or demo contract violation. `missing-*` codes are tolerated by the default build during the documentation rollout.
 */
export type ContractViolationCode =
    | 'missing-content'
    | 'missing-demo'
    | 'content-export'
    | 'content-shape'
    | 'missing-prop-description'
    | 'unknown-prop-description'
    | 'legacy-example-route'
    | 'duplicate-demo'
    | 'demo-export'
    | 'demo-directive'
    | 'forbidden-import'

/**
 * A single breach of the per-component content or demo contract.
 */
export type ContractViolation = {
    slug: string
    code: ContractViolationCode
    file: string
    message: string
}

/**
 * A component category parsed from `docs/components/<category>.md`.
 */
export type ParsedCategory = {
    id: ComponentDocCategoryId
    title: string
    slugs: readonly string[]
}

/**
 * A row of the `docs/components/CATALOG.md` table.
 */
export type CatalogRow = {
    slug: string
    name: string
    cssEquivalent: string
    usage: ComponentDocUsage
}

/**
 * A demo module that a generated module imports lazily: server demos through the server loader map, client demos through the client demo host.
 */
export type DemoLoaderEntry = {
    slug: string
    modulePath: string
    exportName: string
    isClient: boolean
}

const ROOT_DIR = path.resolve(import.meta.dir, '..')
const PACKAGE_DIR = path.join(ROOT_DIR, 'packages', 'shadcn')
const SHOWCASE_SRC_DIR = path.join(ROOT_DIR, 'apps', 'showcase', 'src')
const CONTENT_DIR = path.join(SHOWCASE_SRC_DIR, 'entities', 'component-doc', 'content')
const DEMO_DIR = path.join(SHOWCASE_SRC_DIR, 'features', 'component-demo')
const DOCS_OUTPUT_PATH = path.join(SHOWCASE_SRC_DIR, 'entities', 'component-doc', 'component-doc.generated.ts')
const SERVER_DEMO_LOADERS_OUTPUT_PATH = path.join(SHOWCASE_SRC_DIR, 'widgets', 'component-doc', 'component-server-demo-loaders.generated.ts')
const CLIENT_DEMO_HOST_OUTPUT_PATH = path.join(SHOWCASE_SRC_DIR, 'features', 'component-doc', 'component-client-demo.generated.client.tsx')
const COMPONENT_SPEC_DIR = path.join(ROOT_DIR, 'docs', 'components')
const CATALOG_PATH = path.join(COMPONENT_SPEC_DIR, 'CATALOG.md')
const CHANGELOG_PATH = path.join(ROOT_DIR, 'CHANGELOG.md')
const COMPONENT_TSCONFIG_PATH = path.join(PACKAGE_DIR, 'tsconfig.json')

const CATEGORY_IDS = [
    'forms-and-actions',
    'layout-and-navigation',
    'data-display-and-typography',
    'overlays-and-feedback',
    'ai-and-observability',
    'editorial-and-scroll',
] as const satisfies readonly ComponentDocCategoryId[]

const EXAMPLE_IDS = [
    'paas-console',
    'ai-workbench',
    'workspace-settings',
    'media-studio',
    'developer-portal',
    'tech-blog',
    'admin-console',
    'memo-workspace',
] as const satisfies readonly ComponentDocExampleId[]

const CHANGE_CATEGORIES = ['추가', '변경', '수정', '제거'] as const satisfies readonly ComponentDocChangeCategory[]

const CONTENT_EXPORT_NAME = 'COMPONENT_DOC_CONTENT'
const DEMO_EXPORT_SUFFIX = 'Demo'
const DEMO_CLIENT_SUFFIX = '-demo.client.tsx'
const DEMO_SERVER_SUFFIX = '-demo.tsx'
const FC_TYPE_NAME = 'FC'
const PACKAGE_IMPORT_PREFIX = '@sharpening/core'
const SHOWCASE_UI_ALIAS = '@shared/ui/'
const PACKAGE_UI_PATH = `${PACKAGE_IMPORT_PREFIX}/components/`
const PACKAGE_LIB_PATH_BY_SHOWCASE_ALIAS = new Map([
    ['@shared/lib/cn', `${PACKAGE_IMPORT_PREFIX}/lib/cn`],
    ['@shared/lib/locale', `${PACKAGE_IMPORT_PREFIX}/lib/locale`],
])
const FRAMEWORK_PACKAGES = ['react', 'react-dom', 'next'] as const
const EXCLUDED_PEER_PACKAGES = new Set(['@sharpening/css', '@sharpening/scrollbar-toc'])
const NON_REGISTRY_NPM_PACKAGES = new Set(['react', 'react-dom'])
const MISSING_VIOLATION_CODES = new Set<ContractViolationCode>(['missing-content', 'missing-demo'])
const UNRELEASED_VERSION = 'Unreleased'
const RELEASE_ADDITION_CATEGORY = '추가'
const COMPONENT_ANNOUNCEMENT_PATTERN = /^`@sharpening\/core`\s*컴포넌트/
const CATEGORY_TITLE_PATTERN = /^#\s+컴포넌트 명세\s+—\s+(.+?)\s*\(?(\d+)종\)?\s*$/m
const CATEGORY_TARGET_PATTERN = /^대상:\s*(.+)$/m
const CATEGORY_HEADING_SLUG_PATTERN = /^###\s+.+?\(`@shared\/ui\/([a-z0-9-]+)`/gm
const INLINE_CODE_PATTERN = /`([^`]+)`/g
const TABLE_CELL_SEPARATOR = /(?<!\\)\|/
const CATALOG_ROW_NUMBER_PATTERN = /^\d+$/
const CATALOG_ALL_EXAMPLES_MARKER = '외 전체'
const CATALOG_HOME_ROUTE = '/'
const GLOBAL_PLACEMENT_BY_CATALOG_MARKER = new Map<string, ComponentDocGlobalPlacement>([
    ['apps/showcase/src/shared/providers', 'providers'],
    ['ThemeBar', 'header'],
])
const EXAMPLES_ROUTE_BASE = '/examples'
const EXAMPLES_ROUTE_PREFIX = `${EXAMPLES_ROUTE_BASE}/`
const LEGACY_EXAMPLE_ROUTE_PATTERN = new RegExp(`^/(?:${EXAMPLE_IDS.join('|')})(?:$|[/#?\\s])`)

const toRepoPath = (filePath: string) => toPosixPath(path.relative(ROOT_DIR, filePath))

const isExampleId = (value: string): value is ComponentDocExampleId => EXAMPLE_IDS.some((id) => id === value)

const isChangeCategory = (value: string): value is ComponentDocChangeCategory => CHANGE_CATEGORIES.some((category) => category === value)

const collectInlineCode = (text: string) => Array.from(text.matchAll(INLINE_CODE_PATTERN)).map((match) => match[1] ?? '')

/**
 * Converts a kebab-case slug into PascalCase (`alert-dialog` -> `AlertDialog`).
 */
export const toPascalCase = (slug: string) =>
    slug
        .split('-')
        .map((word) => `${word.charAt(0).toUpperCase()}${word.slice(1)}`)
        .join('')

/**
 * Parses the title, member count and component slugs of a category spec. Slugs come from the `대상:` line, or from
 * `### Name (`@shared/ui/<slug>`...)` headings when the document has no such line.
 */
export const parseCategoryDocument = (markdown: string, id: ComponentDocCategoryId): ParsedCategory => {
    const titleMatch = CATEGORY_TITLE_PATTERN.exec(markdown)
    const targetLine = CATEGORY_TARGET_PATTERN.exec(markdown)?.[1]
    const slugs = targetLine
        ? collectInlineCode(targetLine)
        : Array.from(markdown.matchAll(CATEGORY_HEADING_SLUG_PATTERN)).map((match) => match[1] ?? '')

    if (!titleMatch?.[1] || !titleMatch[2]) {
        throw new Error(`docs/components/${id}.md 의 제목 줄(# 컴포넌트 명세 — <제목> (<N>종))을 찾을 수 없습니다`)
    }

    if (slugs.length !== Number(titleMatch[2])) {
        throw new Error(`docs/components/${id}.md 의 컴포넌트 수가 제목(${titleMatch[2]}종)과 다릅니다: ${slugs.length}종`)
    }

    return { id, title: titleMatch[1], slugs }
}

const toCatalogExampleId = (route: string) => {
    const id = route.startsWith(EXAMPLES_ROUTE_PREFIX) ? route.slice(EXAMPLES_ROUTE_PREFIX.length) : ''

    return isExampleId(id) ? id : null
}

/**
 * Parses which showcase examples (`/examples/<id>`) and global placements (shared providers, `ThemeBar` header) use a component from the
 * catalog's example column. The home route `/` is accepted and not recorded; any other inline code throws, so a stale or misspelled route
 * cannot silently drop usage data.
 */
export const parseCatalogUsage = (cell: string): ComponentDocUsage => {
    const entries = collectInlineCode(cell)
    const unknownEntries = entries.filter(
        (entry) => entry !== CATALOG_HOME_ROUTE && !GLOBAL_PLACEMENT_BY_CATALOG_MARKER.has(entry) && toCatalogExampleId(entry) === null,
    )

    if (unknownEntries.length > 0) {
        throw new Error(
            `docs/components/CATALOG.md 시안 경로 열에 알 수 없는 항목이 있습니다: ${unknownEntries.map((entry) => `\`${entry}\``).join(', ')} (허용: \`${EXAMPLES_ROUTE_PREFIX}<${EXAMPLE_IDS.join(' | ')}>\`, \`${CATALOG_HOME_ROUTE}\`, ${[...GLOBAL_PLACEMENT_BY_CATALOG_MARKER.keys()].map((marker) => `\`${marker}\``).join(', ')})`,
        )
    }

    const listed = entries.flatMap((entry) => toCatalogExampleId(entry) ?? [])
    const ids = cell.includes(CATALOG_ALL_EXAMPLES_MARKER) ? [...listed, ...EXAMPLE_IDS.filter((id) => !listed.includes(id))] : listed
    const globalPlacements = entries.flatMap((entry) => GLOBAL_PLACEMENT_BY_CATALOG_MARKER.get(entry) ?? [])

    return {
        examples: ids.map((id) => ({ id, href: `${EXAMPLES_ROUTE_PREFIX}${id}` })),
        isUsedGlobally: globalPlacements.length > 0,
        globalPlacements,
    }
}

/**
 * Parses the component table of `docs/components/CATALOG.md` into rows keyed by slug.
 */
export const parseCatalog = (markdown: string) =>
    new Map(
        markdown.split('\n').flatMap((line): readonly (readonly [string, CatalogRow])[] => {
            if (!line.startsWith('|')) {
                return []
            }

            const cells = line
                .split(TABLE_CELL_SEPARATOR)
                .slice(1, -1)
                .map((cell) => cell.trim().replaceAll('\\|', '|'))
            const [rowNumber, name, slugCell, cssEquivalent, usageCell] = cells

            if (
                !rowNumber ||
                !CATALOG_ROW_NUMBER_PATTERN.test(rowNumber) ||
                !name ||
                !slugCell ||
                cssEquivalent === undefined ||
                usageCell === undefined
            ) {
                return []
            }

            const slug = slugCell.replaceAll('`', '')
            return [[slug, { slug, name, cssEquivalent, usage: parseCatalogUsage(usageCell) }]]
        }),
    )

/**
 * Finds the changelog entry that introduced a component. Component announcements are `추가` entries that start with
 * `` `@sharpening/core` 컴포넌트 ``. The oldest announcement naming the slug in inline code introduced that component (it may still be in
 * `[Unreleased]`); every other component belongs to the oldest released announcement. Neither the component count nor its wording matters.
 */
export const findComponentIntroduction = (entries: readonly ChangelogEntry[], slug: string) => {
    const announcements = entries.filter((entry) => entry.category === RELEASE_ADDITION_CATEGORY && COMPONENT_ANNOUNCEMENT_PATTERN.test(entry.text))

    return (
        announcements.filter((entry) => collectInlineCode(entry.text).includes(slug)).at(-1) ??
        announcements.filter((entry) => entry.version !== UNRELEASED_VERSION).at(-1) ??
        null
    )
}

/**
 * Returns the identifiers whose inline-code mention links a changelog entry to a component: every export name, plus the slug when it is
 * hyphenated (single-word slugs such as `card` or `button` collide with HTML tags and token names).
 */
export const toHistoryIdentifiers = (slug: string, exportNames: readonly string[]) => new Set([...exportNames, ...(slug.includes('-') ? [slug] : [])])

/**
 * Links changelog entries to a component: the entry that introduced it (marked `release` once its version is released) and entries mentioning
 * the component in inline code.
 */
export const linkComponentHistory = (
    entries: readonly ChangelogEntry[],
    identifiers: ReadonlySet<string>,
    introduction: ChangelogEntry | null,
): readonly ComponentDocChange[] =>
    entries
        .filter((entry) => entry.index === introduction?.index || [...collectInlineCodeIdentifiers(entry.text)].some((name) => identifiers.has(name)))
        .map((entry) => {
            if (!isChangeCategory(entry.category)) {
                throw new Error(`CHANGELOG.md 의 알 수 없는 분류: ${entry.category}`)
            }

            return {
                version: entry.version,
                date: entry.date,
                category: entry.category,
                text: entry.text,
                match: entry.index === introduction?.index && entry.version !== UNRELEASED_VERSION ? 'release' : 'mention',
            }
        })

const BASE_LABEL: Record<ExtractedBase['kind'], (base: ExtractedBase) => string> = {
    element: (base) => `\`<${base.name}>\` 요소`,
    primitive: (base) => `\`${base.module ?? ''}\` \`${base.name}\``,
    component: (base) => `\`${base.name}\` 컴포넌트`,
    type: (base) => `\`${base.module ?? ''}\` \`${base.name}\``,
}

/**
 * Summarizes the inherited props of an export in Korean, or returns null when nothing is inherited.
 */
export const toInheritedPropsNote = (bases: readonly ExtractedBase[]) => {
    if (bases.length === 0) {
        return null
    }

    const labels = bases.map((base) => {
        const omitted = base.omittedProps.length > 0 ? `(${base.omittedProps.map((name) => `\`${name}\``).join(', ')} 제외)` : ''
        return `${BASE_LABEL[base.kind](base)}${omitted}`
    })

    return `그 밖에 ${labels.join(', ')}의 props를 모두 받습니다.`
}

const createSourceFile = (source: string, fileName: string) =>
    ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, fileName.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)

const hasExportModifier = (statement: ts.Statement) =>
    ts.canHaveModifiers(statement) && (ts.getModifiers(statement) ?? []).some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)

/**
 * Lists the names a module exports (`*` for star re-exports, `default` for default exports).
 */
export const collectExportNames = (source: string, fileName: string) =>
    createSourceFile(source, fileName).statements.flatMap((statement): readonly string[] => {
        if (ts.isExportDeclaration(statement)) {
            return statement.exportClause && ts.isNamedExports(statement.exportClause)
                ? statement.exportClause.elements.map((element) => element.name.text)
                : ['*']
        }

        if (ts.isExportAssignment(statement)) {
            return ['default']
        }

        if (!hasExportModifier(statement)) {
            return []
        }

        if (ts.isVariableStatement(statement)) {
            return statement.declarationList.declarations.map((declaration) => declaration.name.getText())
        }

        if (
            ts.isFunctionDeclaration(statement) ||
            ts.isClassDeclaration(statement) ||
            ts.isTypeAliasDeclaration(statement) ||
            ts.isInterfaceDeclaration(statement)
        ) {
            return [statement.name?.text ?? 'default']
        }

        return []
    })

/**
 * Narrows an imported `COMPONENT_DOC_CONTENT` value and lists every shape problem in Korean.
 */
export const validateContentValue = (value: unknown) => {
    if (!isRecord(value)) {
        return { content: null, problems: ['COMPONENT_DOC_CONTENT 가 객체가 아닙니다'] }
    }

    const { summary, description, usageNotes, accessibility, props } = value
    const propEntries = isRecord(props) ? Object.entries(props) : []
    const isNonEmptyList = (list: unknown) => isStringArray(list) && list.length > 0 && list.every((entry) => entry.trim() !== '')
    const problems = [
        typeof summary === 'string' && summary.trim() !== '' ? null : 'summary 는 비어 있지 않은 문자열이어야 합니다',
        isNonEmptyList(description) ? null : 'description 은 비어 있지 않은 문자열 배열이어야 합니다',
        isNonEmptyList(usageNotes) ? null : 'usageNotes 는 비어 있지 않은 문자열 배열이어야 합니다',
        isStringArray(accessibility) && accessibility.every((entry) => entry.trim() !== '')
            ? null
            : 'accessibility 는 문자열 배열이어야 합니다(없으면 [])',
        isRecord(props) ? null : 'props 는 export 이름을 키로 하는 객체여야 합니다',
        ...propEntries.flatMap(([exportName, descriptions]) =>
            isStringRecord(descriptions) ? [] : [`props.${exportName} 는 prop 이름 -> 설명 문자열 객체여야 합니다`],
        ),
    ].filter((problem): problem is string => problem !== null)

    if (
        problems.length > 0 ||
        typeof summary !== 'string' ||
        !isStringArray(description) ||
        !isStringArray(usageNotes) ||
        !isStringArray(accessibility)
    ) {
        return { content: null, problems }
    }

    const content: ComponentDocContent = {
        summary,
        description,
        usageNotes,
        accessibility,
        props: Object.fromEntries(
            propEntries.flatMap(([exportName, descriptions]) => (isStringRecord(descriptions) ? [[exportName, descriptions]] : [])),
        ),
    }

    return { content, problems }
}

/**
 * Checks that every own, variant and override prop of every component export has a description and that no description points at a missing prop.
 */
export const checkPropDescriptions = (
    slug: string,
    file: string,
    exports: readonly ExtractedExport[],
    descriptions: ComponentDocContent['props'],
): readonly ContractViolation[] => {
    const documentable = exports.filter((entry) => entry.kind === 'component' && entry.aliasOf === null)
    const missing = documentable.flatMap((entry) =>
        entry.props
            .filter((prop) => (descriptions[entry.name]?.[prop.name] ?? '').trim() === '')
            .map((prop): ContractViolation => ({
                slug,
                code: 'missing-prop-description',
                file,
                message: `설명 없는 prop: ${entry.name}.${prop.name} (${prop.origin}, ${prop.type})`,
            })),
    )
    const unknown = Object.entries(descriptions).flatMap(([exportName, props]): readonly ContractViolation[] => {
        const target = documentable.find((entry) => entry.name === exportName)

        if (!target) {
            return [{ slug, code: 'unknown-prop-description', file, message: `설명할 자체 prop 이 있는 컴포넌트 export 가 아님: ${exportName}` }]
        }

        return Object.keys(props)
            .filter((propName) => !target.props.some((prop) => prop.name === propName))
            .map((propName) => ({ slug, code: 'unknown-prop-description', file, message: `소스에 없는 prop 설명: ${exportName}.${propName}` }))
    })

    return [...missing, ...unknown]
}

/**
 * Flags inline code in content text that names a showcase example by its old route (`/<id>`), which now only redirects to `/examples/<id>`.
 */
export const checkContentExampleRoutes = (slug: string, file: string, content: ComponentDocContent): readonly ContractViolation[] =>
    [
        content.summary,
        ...content.description,
        ...content.usageNotes,
        ...content.accessibility,
        ...Object.values(content.props).flatMap((descriptions) => Object.values(descriptions)),
    ]
        .flatMap((text) => collectInlineCode(text))
        .filter((code) => LEGACY_EXAMPLE_ROUTE_PATTERN.test(code))
        .map((code) => ({
            slug,
            code: 'legacy-example-route',
            file,
            message: `예전 예시 경로: \`${code}\` (\`${EXAMPLES_ROUTE_BASE}${code}\` 로 적습니다)`,
        }))

/**
 * Lists the npm packages a demo may import: the framework packages and the `@sharpening/core` peers, without the Sharpening packages that components
 * already wrap (`@sharpening/css` is imported once by the app, `@sharpening/scrollbar-toc` is used through `ScrollbarToc`).
 */
export const resolveDemoAllowedPackages = (peerDependencies: Readonly<Record<string, string>>) =>
    new Set([...FRAMEWORK_PACKAGES, ...Object.keys(peerDependencies).filter((name) => !EXCLUDED_PEER_PACKAGES.has(name))])

const isAllowedDemoImport = (specifier: string, allowedPackages: ReadonlySet<string>) =>
    (specifier.startsWith(SHOWCASE_UI_ALIAS) && specifier.length > SHOWCASE_UI_ALIAS.length) ||
    PACKAGE_LIB_PATH_BY_SHOWCASE_ALIAS.has(specifier) ||
    (!specifier.startsWith('.') && !specifier.startsWith('@shared/') && allowedPackages.has(toPackageName(specifier)))

const findExportedVariable = (source: string, fileName: string, name: string) =>
    createSourceFile(source, fileName)
        .statements.filter(ts.isVariableStatement)
        .filter(hasExportModifier)
        .flatMap((statement) => [...statement.declarationList.declarations])
        .find((declaration) => declaration.name.getText() === name)

/**
 * Checks a demo module: a single props-less `FC` export named `<PascalSlug>Demo`, a `'use client'` directive exactly when the file is `*.client.tsx`,
 * and imports limited to what a package consumer can use.
 */
export const checkDemoSource = (
    slug: string,
    fileName: string,
    source: string,
    allowedPackages: ReadonlySet<string>,
    file = fileName,
): readonly ContractViolation[] => {
    const exportName = `${toPascalCase(slug)}${DEMO_EXPORT_SUFFIX}`
    const exportNames = collectExportNames(source, fileName)
    const declaration = findExportedVariable(source, fileName, exportName)
    const annotation = declaration?.type
    const initializer = declaration?.initializer
    const isPropsLessFc =
        annotation !== undefined &&
        ts.isTypeReferenceNode(annotation) &&
        annotation.typeName.getText() === FC_TYPE_NAME &&
        annotation.typeArguments === undefined &&
        initializer !== undefined &&
        ts.isArrowFunction(initializer) &&
        initializer.parameters.length === 0
    const isClientFile = fileName.endsWith(DEMO_CLIENT_SUFFIX)
    const isClientSource = hasUseClientDirective(source)
    const forbidden = collectModuleSpecifiers(source, fileName)
        .map(({ specifier }) => specifier)
        .filter((specifier) => !isAllowedDemoImport(specifier, allowedPackages))

    return [
        ...(exportNames.length === 1 && exportNames[0] === exportName
            ? []
            : [
                  {
                      slug,
                      code: 'demo-export' as const,
                      file,
                      message: `export 는 ${exportName} 하나여야 합니다: ${exportNames.join(', ') || '(없음)'}`,
                  },
              ]),
        ...(declaration && !isPropsLessFc
            ? [
                  {
                      slug,
                      code: 'demo-export' as const,
                      file,
                      message: `${exportName} 은 props 없는 FC(const ${exportName}: FC = () => ...)여야 합니다`,
                  },
              ]
            : []),
        ...(isClientFile === isClientSource
            ? []
            : [
                  {
                      slug,
                      code: 'demo-directive' as const,
                      file,
                      message: isClientFile
                          ? "*.client.tsx 데모는 'use client' 로 시작해야 합니다"
                          : "'use client' 데모는 파일 이름이 *-demo.client.tsx 여야 합니다",
                  },
              ]),
        ...forbidden.map((specifier) => ({
            slug,
            code: 'forbidden-import' as const,
            file,
            message: `금지된 import: ${specifier} (${[`${SHOWCASE_UI_ALIAS}*`, ...PACKAGE_LIB_PATH_BY_SHOWCASE_ALIAS.keys(), ...allowedPackages].join(', ')} 만 허용)`,
        })),
    ]
}

/**
 * Rewrites showcase aliases in demo source to the published package paths shown to readers.
 */
export const toDemoDisplaySource = (source: string, fileName: string) =>
    rewriteModuleSpecifiers(source, fileName, (specifier) => {
        const packageLibPath = PACKAGE_LIB_PATH_BY_SHOWCASE_ALIAS.get(specifier)

        if (packageLibPath) {
            return packageLibPath
        }

        return specifier.startsWith(SHOWCASE_UI_ALIAS) ? `${PACKAGE_UI_PATH}${specifier.slice(SHOWCASE_UI_ALIAS.length)}` : specifier
    })

/**
 * Collects the documented variant options (cva variants and string-literal union props) of every non-alias component export.
 */
export const collectVariants = (exports: readonly ExtractedExport[]): readonly ComponentDocVariant[] =>
    exports
        .filter((entry) => entry.kind === 'component' && entry.aliasOf === null)
        .flatMap((entry) =>
            entry.props.flatMap((prop) =>
                prop.values
                    ? [
                          {
                              exportName: entry.name,
                              prop: prop.name,
                              values: prop.values,
                              defaultValue: prop.defaultValue,
                              source: prop.cvaName ? ('cva' as const) : ('union' as const),
                              cvaName: prop.cvaName,
                          },
                      ]
                    : [],
            ),
        )

const toDocExports = (exports: readonly ExtractedExport[], descriptions: ComponentDocContent['props']): readonly ComponentDocExport[] =>
    exports.map((entry) => ({
        name: entry.name,
        kind: entry.kind,
        aliasOf: entry.aliasOf,
        dataSlots: entry.dataSlots,
        bases: entry.bases,
        inheritedPropsNote: entry.kind === 'component' ? toInheritedPropsNote(entry.bases) : null,
        props: entry.props.map((prop) => ({
            name: prop.name,
            type: prop.type,
            isRequired: prop.isRequired,
            defaultValue: prop.defaultValue,
            origin: prop.origin,
            description: descriptions[entry.aliasOf ?? entry.name]?.[prop.name] ?? '',
        })),
    }))

/**
 * Formats violations for people: missing files are grouped per kind, every other violation gets its own line.
 */
export const formatViolations = (violations: readonly ContractViolation[]) => {
    const missingContent = violations.filter((violation) => violation.code === 'missing-content').map((violation) => violation.slug)
    const missingDemo = violations.filter((violation) => violation.code === 'missing-demo').map((violation) => violation.slug)
    const others = violations.filter((violation) => !MISSING_VIOLATION_CODES.has(violation.code))

    return [
        ...(missingContent.length > 0 ? [`내용 파일 없음 (${missingContent.length}종): ${missingContent.join(', ')}`] : []),
        ...(missingDemo.length > 0 ? [`데모 파일 없음 (${missingDemo.length}종): ${missingDemo.join(', ')}`] : []),
        ...others.map((violation) => `${violation.slug}: ${violation.file} - ${violation.message}`),
    ].join('\n')
}

/**
 * Returns the violations that block a build: every violation in strict mode, otherwise everything except missing content or demo files.
 */
export const selectBlockingViolations = (violations: readonly ContractViolation[], isStrict: boolean) =>
    violations.filter((violation) => isStrict || !MISSING_VIOLATION_CODES.has(violation.code))

const readOptionalFile = async (filePath: string) => {
    try {
        return await readFile(filePath, 'utf8')
    } catch (error) {
        if (isRecord(error) && error.code === 'ENOENT') {
            return null
        }

        throw error
    }
}

const loadContent = async (slug: string, exports: readonly ExtractedExport[]) => {
    const filePath = path.join(CONTENT_DIR, `${slug}.ts`)
    const file = toRepoPath(filePath)
    const source = await readOptionalFile(filePath)

    if (source === null) {
        return { content: null, violations: [{ slug, code: 'missing-content' as const, file, message: '내용 파일이 없습니다' }] }
    }

    const exportNames = collectExportNames(source, filePath)

    if (exportNames.length !== 1 || exportNames[0] !== CONTENT_EXPORT_NAME) {
        return {
            content: null,
            violations: [
                {
                    slug,
                    code: 'content-export' as const,
                    file,
                    message: `export 는 ${CONTENT_EXPORT_NAME} 하나여야 합니다: ${exportNames.join(', ') || '(없음)'}`,
                },
            ],
        }
    }

    const loaded: unknown = await import(pathToFileURL(filePath).href)
    const { content, problems } = validateContentValue(isRecord(loaded) ? loaded[CONTENT_EXPORT_NAME] : undefined)

    if (!content) {
        return { content: null, violations: problems.map((message) => ({ slug, code: 'content-shape' as const, file, message })) }
    }

    return {
        content,
        violations: [...checkPropDescriptions(slug, file, exports, content.props), ...checkContentExampleRoutes(slug, file, content)],
    }
}

const loadDemo = async (slug: string, allowedPackages: ReadonlySet<string>) => {
    const candidates = await Promise.all(
        [`${slug}${DEMO_CLIENT_SUFFIX}`, `${slug}${DEMO_SERVER_SUFFIX}`].map(async (fileName) => ({
            fileName,
            source: await readOptionalFile(path.join(DEMO_DIR, fileName)),
        })),
    )
    const present = candidates.flatMap(({ fileName, source }) => (source === null ? [] : [{ fileName, source }]))
    const [found, ...extra] = present

    if (!found) {
        return {
            demo: null,
            loader: null,
            violations: [
                {
                    slug,
                    code: 'missing-demo' as const,
                    file: toRepoPath(path.join(DEMO_DIR, `${slug}${DEMO_SERVER_SUFFIX}`)),
                    message: `데모 파일이 없습니다(${slug}${DEMO_CLIENT_SUFFIX} 또는 ${slug}${DEMO_SERVER_SUFFIX})`,
                },
            ],
        }
    }

    const file = toRepoPath(path.join(DEMO_DIR, found.fileName))

    if (extra.length > 0) {
        return {
            demo: null,
            loader: null,
            violations: [{ slug, code: 'duplicate-demo' as const, file, message: '데모 파일은 .client.tsx 와 .tsx 중 하나만 둡니다' }],
        }
    }

    const violations = checkDemoSource(slug, found.fileName, found.source, allowedPackages, file)

    if (violations.length > 0) {
        return { demo: null, loader: null, violations }
    }

    const isClient = found.fileName.endsWith(DEMO_CLIENT_SUFFIX)
    const demo: ComponentDocDemo = {
        fileName: found.fileName,
        source: toDemoDisplaySource(found.source, found.fileName),
        isClient,
    }
    const loader: DemoLoaderEntry = {
        slug,
        modulePath: `@features/component-demo/${found.fileName.replace(/\.tsx$/, '')}`,
        exportName: `${toPascalCase(slug)}${DEMO_EXPORT_SUFFIX}`,
        isClient,
    }

    return { demo, loader, violations }
}

const readCategories = async () =>
    Promise.all(CATEGORY_IDS.map(async (id) => parseCategoryDocument(await readFile(path.join(COMPONENT_SPEC_DIR, `${id}.md`), 'utf8'), id)))

const indexComponentPlacement = (categories: readonly ParsedCategory[], registryNames: readonly string[]) => {
    const ordered = categories.flatMap((category) => category.slugs.map((slug) => ({ slug, category: { id: category.id, title: category.title } })))
    const placement = new Map(ordered.map((entry, index) => [entry.slug, { ...entry, order: index + 1 }]))
    const unplaced = registryNames.filter((name) => !placement.has(name))
    const unknown = ordered.filter((entry) => !registryNames.includes(entry.slug)).map((entry) => entry.slug)

    if (unplaced.length > 0 || unknown.length > 0 || placement.size !== ordered.length) {
        throw new Error(
            `카테고리 문서와 레지스트리가 맞지 않습니다. 카테고리 없음: ${unplaced.join(', ') || '-'}, 레지스트리에 없음: ${unknown.join(', ') || '-'}, 중복 여부: ${placement.size !== ordered.length}`,
        )
    }

    return placement
}

/**
 * Reads every input, extracts the component APIs and assembles the documentation data for the requested slugs (all registry components by default).
 */
export const buildComponentDocs = async ({ slugs = [] }: { slugs?: readonly string[] } = {}) => {
    const input = await readRegistryBuildInput()
    const registryNames = input.registry.items.map((item) => item.name)
    const unknownSlugs = slugs.filter((slug) => !registryNames.includes(slug))

    if (unknownSlugs.length > 0) {
        throw new Error(`레지스트리에 없는 컴포넌트: ${unknownSlugs.join(', ')}`)
    }

    const [categories, catalogRaw, changelogRaw] = await Promise.all([
        readCategories(),
        readFile(CATALOG_PATH, 'utf8'),
        readFile(CHANGELOG_PATH, 'utf8'),
    ])
    const placement = indexComponentPlacement(categories, registryNames)
    const catalog = parseCatalog(catalogRaw)
    const changelog = parseChangelog(changelogRaw)
    const allowedPackages = resolveDemoAllowedPackages(input.peerDependencies)
    const targets = [...(slugs.length > 0 ? slugs : registryNames)].sort(
        (left, right) => (placement.get(left)?.order ?? 0) - (placement.get(right)?.order ?? 0),
    )
    const program = createComponentProgram(
        targets.map((slug) => path.join(PACKAGE_DIR, 'components', `${slug}.tsx`)),
        COMPONENT_TSCONFIG_PATH,
    )

    const results = await Promise.all(
        targets.map(async (slug) => {
            const modulePath = `components/${slug}.tsx`
            const source = input.sources.get(modulePath)
            const place = placement.get(slug)
            const row = catalog.get(slug)

            if (source === undefined || !place || !row) {
                throw new Error(`${slug}: 소스, 카테고리 또는 CATALOG.md 행이 없습니다`)
            }

            const exports = extractComponentApi(program, path.join(PACKAGE_DIR, modulePath))
            const { packages, moduleIds } = analyzeModuleImports(modulePath, source)
            const [contentResult, demoResult] = await Promise.all([loadContent(slug, exports), loadDemo(slug, allowedPackages)])
            const validContent = contentResult.violations.length === 0 ? contentResult.content : null

            const doc: ComponentDoc = {
                slug,
                name: row.name,
                category: place.category,
                order: place.order,
                sourcePath: `packages/shadcn/${modulePath}`,
                isClientComponent: hasUseClientDirective(source),
                importPath: `${PACKAGE_UI_PATH}${slug}`,
                registryItemName: toRegistryDependency(`components/${slug}`),
                dependencies: {
                    npm: packages.filter((name) => !NON_REGISTRY_NPM_PACKAGES.has(name)),
                    registry: moduleIds
                        .filter((moduleId) => moduleId.startsWith('components/'))
                        .map((moduleId) => moduleId.slice('components/'.length)),
                    internal: moduleIds.filter((moduleId) => !moduleId.startsWith('components/')),
                },
                exports: toDocExports(exports, validContent?.props ?? {}),
                variants: collectVariants(exports),
                cssEquivalent: row.cssEquivalent,
                usage: row.usage,
                content: validContent
                    ? {
                          summary: validContent.summary,
                          description: validContent.description,
                          usageNotes: validContent.usageNotes,
                          accessibility: validContent.accessibility,
                      }
                    : null,
                demo: demoResult.demo,
                history: linkComponentHistory(
                    changelog,
                    toHistoryIdentifiers(
                        slug,
                        exports.map((entry) => entry.name),
                    ),
                    findComponentIntroduction(changelog, slug),
                ),
                isDocumented: validContent !== null && demoResult.demo !== null,
            }

            return { doc, loader: demoResult.loader, violations: [...contentResult.violations, ...demoResult.violations] }
        }),
    )

    return {
        docs: results.map((result) => result.doc),
        loaders: results.flatMap((result) => (result.loader ? [result.loader] : [])),
        violations: results.flatMap((result) => result.violations),
    }
}

const formatTypeScript = async (source: string, filePath: string) => {
    const options = (await prettier.resolveConfig(filePath)) ?? {}
    return prettier.format(source, { ...options, parser: 'typescript', filepath: filePath })
}

/**
 * Renders the `COMPONENT_DOCS` module (formatted with the repository Prettier config).
 */
export const renderComponentDocsModule = async (docs: readonly ComponentDoc[]) =>
    formatTypeScript(
        [
            "import type { ComponentDoc } from '@entities/component-doc/component-doc.type'",
            '',
            `export const COMPONENT_DOCS: readonly ComponentDoc[] = ${JSON.stringify(docs)}`,
            '',
        ].join('\n'),
        DOCS_OUTPUT_PATH,
    )

const toLazyImport = (loader: DemoLoaderEntry) => `async () => (await import('${loader.modulePath}')).${loader.exportName}`

/**
 * Renders the `COMPONENT_SERVER_DEMO_LOADERS` module that a Server Component awaits to render server demos (formatted with the repository Prettier config).
 */
export const renderServerDemoLoadersModule = async (loaders: readonly DemoLoaderEntry[]) =>
    formatTypeScript(
        [
            "import type { FC } from 'react'",
            '',
            'export const COMPONENT_SERVER_DEMO_LOADERS: Readonly<Partial<Record<string, () => Promise<FC>>>> = {',
            ...loaders.filter((loader) => !loader.isClient).map((loader) => `${JSON.stringify(loader.slug)}: ${toLazyImport(loader)},`),
            '}',
            '',
        ].join('\n'),
        SERVER_DEMO_LOADERS_OUTPUT_PATH,
    )

/**
 * Renders the `ComponentClientDemo` client module that lazily loads each client demo with `next/dynamic`, so every page downloads only its own demo chunk (formatted with the repository Prettier config).
 */
export const renderClientDemoHostModule = async (loaders: readonly DemoLoaderEntry[]) =>
    formatTypeScript(
        [
            "'use client'",
            '',
            "import dynamic from 'next/dynamic'",
            "import type { ComponentType, FC } from 'react'",
            '',
            'const CLIENT_DEMOS: Readonly<Partial<Record<string, ComponentType>>> = {',
            ...loaders.filter((loader) => loader.isClient).map((loader) => `${JSON.stringify(loader.slug)}: dynamic(${toLazyImport(loader)}),`),
            '}',
            '',
            'type ComponentClientDemoProps = {',
            '    slug: string',
            '}',
            '',
            'export const ComponentClientDemo: FC<ComponentClientDemoProps> = ({ slug }) => {',
            '    const Demo = CLIENT_DEMOS[slug]',
            '',
            '    return Demo ? <Demo /> : null',
            '}',
            '',
        ].join('\n'),
        CLIENT_DEMO_HOST_OUTPUT_PATH,
    )

/**
 * Renders every generated module for a full build, keyed by their absolute output paths.
 */
export const renderGeneratedModules = async (docs: readonly ComponentDoc[], loaders: readonly DemoLoaderEntry[]) =>
    new Map([
        [DOCS_OUTPUT_PATH, await renderComponentDocsModule(docs)],
        [SERVER_DEMO_LOADERS_OUTPUT_PATH, await renderServerDemoLoadersModule(loaders)],
        [CLIENT_DEMO_HOST_OUTPUT_PATH, await renderClientDemoHostModule(loaders)],
    ])

const runCheck = async (slugs: readonly string[]) => {
    const { violations } = await buildComponentDocs({ slugs })
    const scope = slugs.length > 0 ? slugs.join(', ') : '전체'

    console.log(
        violations.length === 0 ? `계약 위반 없음 (${scope})` : `계약 위반 ${violations.length}건 (${scope})\n${formatViolations(violations)}`,
    )

    return violations.length === 0 ? 0 : 1
}

const runBuild = async (isStrict: boolean) => {
    const { docs, loaders, violations } = await buildComponentDocs()
    const blocking = selectBlockingViolations(violations, isStrict)

    if (blocking.length > 0) {
        console.error(`컴포넌트 문서 생성 실패: 계약 위반 ${blocking.length}건${isStrict ? ' (--strict)' : ''}\n${formatViolations(blocking)}`)
        return 1
    }

    const modules = await renderGeneratedModules(docs, loaders)
    await Promise.all(
        [...modules].map(async ([filePath, content]) => {
            await mkdir(path.dirname(filePath), { recursive: true })
            await writeFile(filePath, content, 'utf8')
        }),
    )

    const documentedCount = docs.filter((doc) => doc.isDocumented).length
    console.log(
        [
            `컴포넌트 문서 ${docs.length}종 생성: 작성 완료 ${documentedCount}종, 미작성 ${docs.length - documentedCount}종, 데모 ${loaders.length}개(서버 ${loaders.filter((loader) => !loader.isClient).length}, 클라이언트 ${loaders.filter((loader) => loader.isClient).length})`,
            ...[...modules.keys()].map((filePath) => `- ${toRepoPath(filePath)}`),
        ].join('\n'),
    )

    return 0
}

if (import.meta.main) {
    const { values, positionals } = parseArgs({
        args: process.argv.slice(2),
        options: { check: { type: 'boolean', default: false }, strict: { type: 'boolean', default: false } },
        allowPositionals: true,
    })

    try {
        process.exitCode = values.check ? await runCheck(positionals) : await runBuild(values.strict)
    } catch (error) {
        console.error(`컴포넌트 문서 생성기 오류: ${error instanceof Error ? error.message : String(error)}`)
        process.exitCode = 2
    }
}
