import { beforeAll, describe, expect, test } from 'bun:test'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import {
    buildComponentDocs,
    checkDemoSource,
    checkPropDescriptions,
    findComponentReleaseEntry,
    formatViolations,
    linkComponentHistory,
    parseCatalogUsage,
    parseCategoryDocument,
    renderClientDemoHostModule,
    renderGeneratedModules,
    renderServerDemoLoadersModule,
    selectBlockingViolations,
    toDemoDisplaySource,
    toHistoryIdentifiers,
    toInheritedPropsNote,
    toPascalCase,
    validateContentValue,
} from './build-component-docs'
import { collectInlineCodeIdentifiers, parseChangelog } from './lib/changelog-parser'
import { createComponentProgram, extractComponentApi, type ExtractedExport } from './lib/component-api-extractor'

const ROOT_DIR = path.resolve(import.meta.dir, '..')
const COMPONENT_DIR = path.join(ROOT_DIR, 'packages', 'shadcn', 'components')
const BASELINE_SLUGS = ['button', 'dialog', 'tabs', 'tooltip', 'toast'] as const
const ALLOWED_PACKAGES = new Set(['react', 'lucide-react'])

const toComponentPath = (slug: string) => path.join(COMPONENT_DIR, `${slug}.tsx`)

let apis = new Map<string, readonly ExtractedExport[]>()
let build: Awaited<ReturnType<typeof buildComponentDocs>>

const findExport = (slug: string, name: string) => {
    const found = apis.get(slug)?.find((entry) => entry.name === name)

    if (!found) {
        throw new Error(`${slug} 에서 ${name} export 를 찾지 못했습니다`)
    }

    return found
}

beforeAll(async () => {
    const program = createComponentProgram(BASELINE_SLUGS.map(toComponentPath), path.join(ROOT_DIR, 'packages', 'shadcn', 'tsconfig.json'))
    apis = new Map(BASELINE_SLUGS.map((slug) => [slug, extractComponentApi(program, toComponentPath(slug))]))
    build = await buildComponentDocs()
})

describe('컴포넌트 API 추출', () => {
    test('Button 의 cva variant · size 옵션과 기본값을 소스 순서대로 읽는다', () => {
        const button = findExport('button', 'Button')
        const variant = button.props.find((prop) => prop.name === 'variant')
        const size = button.props.find((prop) => prop.name === 'size')

        expect(variant).toMatchObject({ origin: 'variant', cvaName: 'buttonVariants', defaultValue: "'default'", isRequired: false })
        expect(variant?.values).toEqual(['default', 'outline', 'secondary', 'ghost', 'destructive', 'signal', 'link'])
        expect(size?.values).toEqual(['xs', 'sm', 'default', 'lg', 'bar', 'bar-sm', 'bar-icon', 'icon', 'icon-xs', 'icon-sm', 'icon-lg'])
        expect(size?.defaultValue).toBe("'default'")
        expect(findExport('button', 'buttonVariants').kind).toBe('variants')
        expect(findExport('button', 'ButtonProps').kind).toBe('type')
    })

    test('상속한 DOM · Radix props 는 표에 섞지 않고 기반 요소로만 요약한다', () => {
        const button = findExport('button', 'Button')
        const dialog = findExport('dialog', 'Dialog')

        expect(button.props.map((prop) => prop.name)).toEqual(['variant', 'size', 'asChild'])
        expect(button.props.find((prop) => prop.name === 'asChild')).toMatchObject({ origin: 'own', type: 'boolean', defaultValue: 'false' })
        expect(button.bases).toEqual([{ kind: 'element', name: 'button', module: null, omittedProps: [] }])
        expect(toInheritedPropsNote(button.bases)).toBe('그 밖에 `<button>` 요소의 props를 모두 받습니다.')
        expect(dialog.props).toEqual([])
        expect(dialog.bases).toEqual([{ kind: 'primitive', name: 'Dialog.Root', module: 'radix-ui', omittedProps: [] }])
    })

    test('Tabs 의 TabsList variant 유니온과 기본값을 읽는다', () => {
        const tabsList = findExport('tabs', 'TabsList')

        expect(tabsList.props).toEqual([
            {
                name: 'variant',
                type: "'bar' | 'fitted'",
                isRequired: false,
                defaultValue: "'bar'",
                origin: 'own',
                cvaName: null,
                values: ['bar', 'fitted'],
            },
        ])
        expect(findExport('tabs', 'TabsTrigger').props).toEqual([])
    })

    test('Dialog 의 export 목록과 data-slot 을 선언 순서대로 읽는다', () => {
        const dialog = apis.get('dialog') ?? []

        expect(dialog.map((entry) => entry.name)).toEqual([
            'Dialog',
            'DialogTrigger',
            'DialogClose',
            'DialogContent',
            'DialogHeader',
            'DialogTitle',
            'DialogDescription',
            'DialogFooter',
        ])
        expect(findExport('dialog', 'DialogContent').dataSlots).toEqual(['dialog-portal', 'dialog-overlay', 'dialog-content', 'dialog-close'])
        expect(findExport('dialog', 'DialogContent').props).toMatchObject([{ name: 'hasCloseButton', defaultValue: 'true', origin: 'own' }])
        expect(findExport('dialog', 'DialogFooter').bases).toEqual([{ kind: 'element', name: 'div', module: null, omittedProps: [] }])
    })

    test('상속 prop 의 기본값을 바꾸면 override 로 싣고 상수 기본값은 리터럴로 푼다', () => {
        const tooltipContent = findExport('tooltip', 'TooltipContent')

        expect(tooltipContent.props.map((prop) => [prop.name, prop.origin, prop.defaultValue])).toEqual([
            ['sideOffset', 'override', '4'],
            ['collisionPadding', 'override', '8'],
        ])
        expect(tooltipContent.props.every((prop) => !prop.type.endsWith('undefined'))).toBe(true)
    })

    test('다른 export 를 가리키는 별칭 export 는 원본의 props 를 그대로 쓴다', () => {
        const appToaster = findExport('toast', 'AppToaster')

        expect(appToaster.aliasOf).toBe('Toaster')
        expect(appToaster.props).toEqual(findExport('toast', 'Toaster').props)
        expect(appToaster.bases).toEqual([{ kind: 'type', name: 'ToasterProps', module: 'sonner', omittedProps: [] }])
    })
})

describe('CHANGELOG 파싱과 버전 히스토리 연결', () => {
    const SAMPLE = [
        '# 변경 이력',
        '',
        '## [Unreleased]',
        '',
        '### 변경',
        '',
        '- `TabsTrigger`에 `whitespace-nowrap` 추가',
        '- `Dialog.Content` 원시 요소 설명',
        '',
        '## [0.1.0] - 2026-12-03',
        '',
        '### 추가',
        '',
        '- `@sharpning/shadcn` 컴포넌트 3종',
        '- `alert-dialog` 와 `card` 문서',
        '  이어지는 줄',
    ].join('\n')

    test('버전 · 날짜 · 분류와 이어지는 줄을 항목 단위로 읽는다', () => {
        expect(parseChangelog(SAMPLE)).toEqual([
            { index: 0, version: 'Unreleased', date: null, category: '변경', text: '`TabsTrigger`에 `whitespace-nowrap` 추가' },
            { index: 1, version: 'Unreleased', date: null, category: '변경', text: '`Dialog.Content` 원시 요소 설명' },
            { index: 2, version: '0.1.0', date: '2026-12-03', category: '추가', text: '`@sharpning/shadcn` 컴포넌트 3종' },
            { index: 3, version: '0.1.0', date: '2026-12-03', category: '추가', text: '`alert-dialog` 와 `card` 문서 이어지는 줄' },
        ])
    })

    test('백틱 안의 선행 식별자만 이름으로 보고 점 표기는 제외한다', () => {
        expect([...collectInlineCodeIdentifiers("`Button size='bar'` `Dialog.Content` `TabsList`")]).toEqual(['Button', 'TabsList'])
    })

    test('export 이름과 하이픈 slug 언급, 최초 릴리스 항목만 연결하고 한 단어 slug 는 연결하지 않는다', () => {
        const entries = parseChangelog(SAMPLE)
        const release = findComponentReleaseEntry(entries, 3)

        expect(release?.index).toBe(2)
        expect(findComponentReleaseEntry(entries, 81)).toBeNull()
        expect(linkComponentHistory(entries, toHistoryIdentifiers('tabs', ['Tabs', 'TabsTrigger']), release).map((change) => change.text)).toEqual([
            '`TabsTrigger`에 `whitespace-nowrap` 추가',
            '`@sharpning/shadcn` 컴포넌트 3종',
        ])
        expect(linkComponentHistory(entries, toHistoryIdentifiers('alert-dialog', ['AlertDialog']), null)).toHaveLength(1)
        expect(linkComponentHistory(entries, toHistoryIdentifiers('card', ['Card']), null)).toEqual([])
        expect(linkComponentHistory(entries, toHistoryIdentifiers('dialog', ['Dialog']), null)).toEqual([])
    })

    test('실제 CHANGELOG 에서 TabsList 변경과 81종 최초 릴리스를 tabs 에 연결한다', () => {
        const tabs = build.docs.find((doc) => doc.slug === 'tabs')

        expect(tabs?.history.find((change) => change.match === 'release')).toMatchObject({ version: '0.1.0', date: '2026-12-03', category: '추가' })
        expect(tabs?.history.some((change) => change.version === '0.1.0' && change.text.includes('`TabsList`'))).toBe(true)
        expect(build.docs.every((doc) => doc.history.some((change) => change.match === 'release'))).toBe(true)
    })
})

describe('문서 원천 파싱', () => {
    test('대상 줄이 없으면 @shared/ui 헤딩으로 소속을 읽고 개수가 제목과 다르면 실패한다', () => {
        const markdown = ['# 컴포넌트 명세 — 에디토리얼 2종', '', '### A (`@shared/ui/post-card`, x)', '### B (`@shared/ui/user-card`, y)'].join('\n')

        expect(parseCategoryDocument(markdown, 'editorial-and-scroll')).toEqual({
            id: 'editorial-and-scroll',
            title: '에디토리얼',
            slugs: ['post-card', 'user-card'],
        })
        expect(() => parseCategoryDocument('# 컴포넌트 명세 — 폼 (3종)\n\n대상: `button`.', 'forms-and-actions')).toThrow()
    })

    test('카탈로그 예시 열을 새 /examples 경로와 전역 사용 여부로 바꾼다', () => {
        expect(parseCatalogUsage('`/workspace-settings` 외 전체').examples).toHaveLength(6)
        expect(parseCatalogUsage('`/tech-blog`, `/`')).toEqual({
            examples: [{ id: 'tech-blog', href: '/examples/tech-blog' }],
            isUsedGlobally: false,
        })
        expect(parseCatalogUsage('`apps/showcase/src/shared/providers` (전역)').isUsedGlobally).toBe(true)
    })

    test('81종을 6개 카테고리 순서와 카탈로그 표시 이름으로 모두 싣는다', () => {
        expect(build.docs).toHaveLength(81)
        expect(build.docs.map((doc) => doc.order)).toEqual(Array.from({ length: 81 }, (_, index) => index + 1))
        expect(build.docs.filter((doc) => doc.category.id === 'editorial-and-scroll')).toHaveLength(15)
        expect(build.docs.find((doc) => doc.slug === 'alert-dialog')).toMatchObject({
            name: 'Alert Dialog',
            importPath: '@sharpning/shadcn/components/alert-dialog',
            registryItemName: '@sharpning/alert-dialog',
            isClientComponent: true,
        })
    })
})

describe('내용 · 데모 계약 검사', () => {
    test('설명 없는 prop 과 소스에 없는 prop 설명을 모두 찾는다', () => {
        const violations = checkPropDescriptions('button', 'button.ts', apis.get('button') ?? [], {
            Button: { variant: '색', size: '크기', isLoading: '없음' },
            ButtonProps: { asChild: '타입 export' },
        })

        expect(violations.map((violation) => [violation.code, violation.message])).toEqual([
            ['missing-prop-description', '설명 없는 prop: Button.asChild (own, boolean)'],
            ['unknown-prop-description', '소스에 없는 prop 설명: Button.isLoading'],
            ['unknown-prop-description', '설명할 자체 prop 이 있는 컴포넌트 export 가 아님: ButtonProps'],
        ])
    })

    test('내용 값의 모양을 좁히고 문제를 한국어로 나열한다', () => {
        expect(validateContentValue({ summary: '요약', description: ['설명'], usageNotes: ['지침'], accessibility: [], props: {} }).problems).toEqual(
            [],
        )
        expect(
            validateContentValue({ summary: '', description: [], usageNotes: ['지침'], accessibility: [1], props: { Button: { variant: 1 } } })
                .problems,
        ).toEqual([
            'summary 는 비어 있지 않은 문자열이어야 합니다',
            'description 은 비어 있지 않은 문자열 배열이어야 합니다',
            'accessibility 는 문자열 배열이어야 합니다(없으면 [])',
            'props.Button 는 prop 이름 -> 설명 문자열 객체여야 합니다',
        ])
    })

    test('데모의 export 이름 · props 없는 FC · use client 와 파일 이름 · import 범위를 검사한다', () => {
        const valid =
            "import type { FC } from 'react'\nimport { Button } from '@shared/ui/button'\n\nexport const AlertDialogDemo: FC = () => <Button>열기</Button>\n"
        const invalid = [
            "import type { FC } from 'react'",
            "import { CONSOLE_ROWS } from '@entities/deployment/deployment.constant'",
            "import { Foo } from 'next-auth'",
            '',
            'export const Demo: FC<{ id: string }> = () => null',
        ].join('\n')

        expect(toPascalCase('alert-dialog')).toBe('AlertDialog')
        expect(checkDemoSource('alert-dialog', 'alert-dialog-demo.tsx', valid, ALLOWED_PACKAGES)).toEqual([])
        expect(checkDemoSource('alert-dialog', 'alert-dialog-demo.client.tsx', invalid, ALLOWED_PACKAGES).map((violation) => violation.code)).toEqual(
            ['demo-export', 'demo-directive', 'forbidden-import', 'forbidden-import'],
        )
        expect(
            checkDemoSource('alert-dialog', 'alert-dialog-demo.tsx', valid.replace('FC = ()', 'FC<{ id: string }> = ()'), ALLOWED_PACKAGES),
        ).toHaveLength(1)
    })

    test('표시용 데모 소스는 쇼케이스 별칭을 패키지 경로로 바꾸고 나머지 바이트는 그대로 둔다', () => {
        const source = "import { Button } from '@shared/ui/button'\nimport { cn } from '@shared/lib/cn'\nimport { X } from 'lucide-react'\n"

        expect(toDemoDisplaySource(source, 'x-demo.tsx')).toBe(
            "import { Button } from '@sharpning/shadcn/components/button'\nimport { cn } from '@sharpning/shadcn/lib/cn'\nimport { X } from 'lucide-react'\n",
        )
    })

    test('미작성 파일은 기본 생성을 막지 않고 엄격 모드에서만 막으며 묶어서 보여 준다', () => {
        const violations = [
            { slug: 'card', code: 'missing-content', file: 'a', message: 'x' },
            { slug: 'card', code: 'missing-demo', file: 'b', message: 'x' },
            { slug: 'badge', code: 'forbidden-import', file: 'c.tsx', message: '금지된 import: ../x' },
        ] as const

        expect(selectBlockingViolations(violations, false)).toHaveLength(1)
        expect(selectBlockingViolations(violations, true)).toHaveLength(3)
        expect(formatViolations(violations)).toBe(
            ['내용 파일 없음 (1종): card', '데모 파일 없음 (1종): card', 'badge: c.tsx - 금지된 import: ../x'].join('\n'),
        )
    })

    test('기준 컴포넌트 3종은 내용 · 데모 계약을 모두 지키고 문서화 완료로 표시된다', () => {
        const baseline = build.violations.filter((violation) => ['button', 'dialog', 'tabs'].includes(violation.slug))
        const documented = build.docs.filter((doc) => doc.isDocumented).map((doc) => doc.slug)

        expect(baseline).toEqual([])
        expect(documented).toEqual(expect.arrayContaining(['button', 'dialog', 'tabs']))
        expect(build.docs.find((doc) => doc.slug === 'dialog')?.demo).toMatchObject({ fileName: 'dialog-demo.client.tsx', isClient: true })
        expect(build.docs.find((doc) => doc.slug === 'button')?.demo?.source).toContain("from '@sharpning/shadcn/components/button'")
    })
})

describe('생성 산출물', () => {
    const LOADERS = [
        { slug: 'button', modulePath: '@features/component-demo/button-demo', exportName: 'ButtonDemo', isClient: false },
        { slug: 'alert-dialog', modulePath: '@features/component-demo/alert-dialog-demo.client', exportName: 'AlertDialogDemo', isClient: true },
    ] as const

    test('서버 로더 모듈은 서버 데모만 싣고 클라이언트 데모를 import 하지 않는다', async () => {
        const source = await renderServerDemoLoadersModule(LOADERS)

        expect(source).toContain("button: async () => (await import('@features/component-demo/button-demo')).ButtonDemo,")
        expect(source).not.toContain('alert-dialog')
        expect(source).not.toContain("'use client'")
    })

    test('클라이언트 데모 호스트는 use client 로 시작하고 클라이언트 데모마다 next/dynamic 으로 따로 불러온다', async () => {
        const source = await renderClientDemoHostModule(LOADERS)

        expect(source.startsWith("'use client'\n")).toBe(true)
        expect(source).toContain("import dynamic from 'next/dynamic'")
        expect(source).toContain(
            "'alert-dialog': dynamic(async () => (await import('@features/component-demo/alert-dialog-demo.client')).AlertDialogDemo),",
        )
        expect(source).not.toContain('button-demo')
        expect(source.match(/^export /gm)).toEqual(['export '])
    })

    test('작성된 데모는 데모 종류에 따라 서버 로더와 클라이언트 호스트 중 정확히 한쪽에만 실린다', () => {
        const documented = build.docs.flatMap((doc) => (doc.demo === null ? [] : [{ slug: doc.slug, isClient: doc.demo.isClient }]))

        expect(build.loaders.map((loader) => loader.slug)).toEqual(documented.map((doc) => doc.slug))
        expect(build.loaders.map((loader) => loader.isClient)).toEqual(documented.map((doc) => doc.isClient))
    })

    test('디스크의 생성 파일이 현재 입력으로 만든 결과와 같다 (bun run components:build 로 갱신)', async () => {
        const blocking = selectBlockingViolations(build.violations, false)
        const modules = await renderGeneratedModules(build.docs, build.loaders)

        expect(formatViolations(blocking)).toBe('')
        await Promise.all(
            [...modules].map(async ([filePath, expected]) => {
                expect(await readFile(filePath, 'utf8')).toBe(expected)
            }),
        )
    })
})
