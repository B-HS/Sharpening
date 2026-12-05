import { cp, mkdir, mkdtemp, readFile, realpath, rm, symlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { SHARPENING_NATIVE_TOKENS } from '../packages/native/tokens'
import { collectFiles } from './lib/collect-files'
import { packPackages } from './pack-packages'

const ROOT_DIR = path.resolve(import.meta.dir, '..')
const DEFAULT_TEMPLATE_DIR = path.join(ROOT_DIR, 'fixtures', 'consumer-next')
const SHOWCASE_PLAYWRIGHT_DIR = path.join(ROOT_DIR, 'apps', 'showcase', 'node_modules', '@playwright', 'test')
const TEMPLATE_FLAG_PREFIX = '--template='
const TEMP_DIR_PREFIX = 'sharpening-consumer-'
const COPY_EXCLUDED_NAMES = new Set(['node_modules', '.next', 'next-env.d.ts', 'bun.lock', 'tsconfig.tsbuildinfo', 'test-results'])
const OUTPUT_TAIL_LINES = 60
const SERVER_READY_TIMEOUT_MS = 30_000
const SERVER_POLL_INTERVAL_MS = 250
const MS_PER_SECOND = 1000
const HTTP_OK = 200
const BASE_ENV = { ...process.env, NEXT_TELEMETRY_DISABLED: '1' }

/**
 * Tailwind utilities that appear only inside `@sharpening/shadcn` sources (`components/` and `internal/`), never in the consumer template.
 * Their presence in the consumer's built CSS proves that the theme's `@source` directives scanned the package inside `node_modules`.
 */
export const PACKAGE_ONLY_CLASSES = [
    'rounded-[var(--sp-radius-control)]',
    'max-h-[calc(100dvh-2rem)]',
    'pointer-coarse:after:size-(--sp-dim-touch-min)',
] as const

/**
 * Custom properties the built CSS must define, coming from `@sharpening/css/tokens.css` through the shadcn theme.
 */
export const REQUIRED_TOKEN_PROPERTIES = ['--sp-background', '--sp-primary', '--sp-radius-control'] as const

/**
 * `data-slot` values the server-rendered page must contain: server-renderable components and the `use client` dialog trigger.
 */
export const REQUIRED_DATA_SLOTS = ['card', 'card-title', 'badge', 'button', 'dialog-trigger'] as const

/**
 * Native token value the consumer page renders on the server from `@sharpening/native/tokens`.
 */
export const EXPECTED_NATIVE_BACKGROUND = SHARPENING_NATIVE_TOKENS.themes.neutralDark.background

const SHARP_RADIUS_RULE_PATTERN = /\[data-radius=(['"]?)sharp\1\]/
const STYLESHEET_HREF_PATTERN = /href="(\/_next\/static\/[^"]+\.css)"/g

const STAGE_LABEL = {
    pack: '패키지 묶음(bun pm pack)',
    copy: '템플릿 복사',
    install: '.tgz 설치(bun add)',
    typecheck: '타입체크(next typegen + tsc)',
    build: '프로덕션 빌드(next build --webpack)',
    artifacts: '빌드 산출물 검사',
    serve: 'next start HTTP 확인',
    browser: '브라우저 계산 스타일 확인(Playwright)',
} as const

type Stage = keyof typeof STAGE_LABEL

/**
 * Escapes a Tailwind class name into the class selector Tailwind emits (`.` followed by the name with every non-identifier character backslash-escaped).
 */
export const toCssClassSelector = (className: string) => `.${className.replace(/[^a-zA-Z0-9_-]/g, (character) => `\\${character}`)}`

/**
 * Lists what the consumer's built CSS is missing: package-only utilities, `--sp-*` token definitions and the `data-radius='sharp'` rule.
 */
export const inspectBuiltCss = (css: string, packageOnlyClasses: readonly string[] = PACKAGE_ONLY_CLASSES) => [
    ...packageOnlyClasses
        .filter((className) => !css.includes(toCssClassSelector(className)))
        .map((className) => `패키지 컴포넌트 전용 유틸리티 '${className}' 가 생성되지 않았습니다(@source 스캔 실패).`),
    ...REQUIRED_TOKEN_PROPERTIES.filter((property) => !css.includes(`${property}:`)).map((property) => `토큰 ${property} 정의가 없습니다.`),
    ...(SHARP_RADIUS_RULE_PATTERN.test(css) ? [] : ["data-radius='sharp' 규칙이 없습니다."]),
]

/**
 * Lists what the server-rendered HTML is missing: component markup (`data-slot`) and the native token rendered on the server.
 */
export const inspectRenderedHtml = (html: string, expectedNativeBackground: string = EXPECTED_NATIVE_BACKGROUND) => [
    ...REQUIRED_DATA_SLOTS.filter((slot) => !html.includes(`data-slot="${slot}"`)).map((slot) => `data-slot="${slot}" 마크업이 없습니다.`),
    ...(html.includes(`data-native-token="background">${expectedNativeBackground}<`)
        ? []
        : [`@sharpening/native/tokens 값 ${expectedNativeBackground} 이 서버 렌더링되지 않았습니다.`]),
]

/**
 * Extracts the stylesheet URLs Next.js links from the rendered HTML.
 */
export const extractStylesheetHrefs = (html: string) => [...html.matchAll(STYLESHEET_HREF_PATTERN)].flatMap(([, href]) => (href ? [href] : []))

/**
 * Parses the smoke CLI arguments. `--template=<dir>` replaces the default `fixtures/consumer-next` template.
 */
export const parseSmokeArgs = (argv: readonly string[]) => {
    const unknownArg = argv.find((arg) => !arg.startsWith(TEMPLATE_FLAG_PREFIX))
    if (unknownArg) {
        throw new Error(`알 수 없는 인자입니다: ${unknownArg} (사용법: bun run scripts/consumer-smoke.ts [--template=<디렉터리>])`)
    }
    const templateArgs = argv.filter((arg) => arg.startsWith(TEMPLATE_FLAG_PREFIX))
    if (templateArgs.length > 1) {
        throw new Error('--template 은 한 번만 지정할 수 있습니다.')
    }
    const templateDir = templateArgs.at(0)?.slice(TEMPLATE_FLAG_PREFIX.length)
    if (templateDir === '') {
        throw new Error('--template 값이 비어 있습니다.')
    }

    return { templateDir: templateDir === undefined ? DEFAULT_TEMPLATE_DIR : path.resolve(templateDir) }
}

const formatSeconds = (milliseconds: number) => `${(milliseconds / MS_PER_SECOND).toFixed(1)}s`

const tailLines = (text: string) => text.trimEnd().split('\n').slice(-OUTPUT_TAIL_LINES).join('\n')

const assertNoProblems = (problems: readonly string[]) => {
    if (problems.length > 0) {
        throw new Error(problems.map((problem) => `- ${problem}`).join('\n'))
    }
}

const runStage = async <T>(stage: Stage, task: () => Promise<T>) => {
    const startedAt = performance.now()
    console.log(`\n[${stage}] ${STAGE_LABEL[stage]}`)
    try {
        const result = await task()
        console.log(`[${stage}] 통과 (${formatSeconds(performance.now() - startedAt)})`)

        return result
    } catch (error: unknown) {
        const detail = error instanceof Error ? error.message : String(error)
        throw new Error(`[${stage}] ${STAGE_LABEL[stage]} 단계 실패\n${detail}`)
    }
}

const runCommand = async (command: readonly string[], cwd: string, env: Record<string, string | undefined> = BASE_ENV) => {
    const child = Bun.spawn([...command], { cwd, env, stdout: 'pipe', stderr: 'pipe' })
    const [exitCode, stdout, stderr] = await Promise.all([child.exited, new Response(child.stdout).text(), new Response(child.stderr).text()])
    const output = `${stdout}${stderr}`
    if (exitCode !== 0) {
        throw new Error(`${command.join(' ')} 가 exit ${exitCode} 로 끝났습니다.\n${tailLines(output)}`)
    }

    return output
}

const resolveRepositoryPlaywright = async () => {
    try {
        return await realpath(SHOWCASE_PLAYWRIGHT_DIR)
    } catch {
        throw new Error(`${path.relative(ROOT_DIR, SHOWCASE_PLAYWRIGHT_DIR)} 가 없습니다. 저장소 루트에서 bun install 을 먼저 실행하세요.`)
    }
}

const linkRepositoryPlaywright = async (consumerDir: string) => {
    const playwrightDir = await resolveRepositoryPlaywright()
    const scopeDir = path.join(consumerDir, 'node_modules', '@playwright')
    await mkdir(scopeDir, { recursive: true })
    await symlink(playwrightDir, path.join(scopeDir, 'test'), 'dir')
}

const findFreePort = () => {
    const probe = Bun.serve({ port: 0, fetch: () => new Response() })
    const { port } = probe
    probe.stop(true)

    return port
}

const waitForServer = async (url: string, server: Bun.Subprocess) => {
    const deadline = performance.now() + SERVER_READY_TIMEOUT_MS
    while (performance.now() < deadline) {
        if (server.exitCode !== null) {
            throw new Error(`next start 가 exit ${server.exitCode} 로 먼저 종료됐습니다.`)
        }
        try {
            await fetch(url)
            return
        } catch {
            await Bun.sleep(SERVER_POLL_INTERVAL_MS)
        }
    }
    throw new Error(`${SERVER_READY_TIMEOUT_MS}ms 안에 ${url} 이 응답하지 않았습니다.`)
}

const checkServedPage = async (url: string) => {
    const response = await fetch(url)
    if (response.status !== HTTP_OK) {
        throw new Error(`GET ${url} 응답 ${response.status} (기대 ${HTTP_OK})`)
    }
    const html = await response.text()
    const hrefs = extractStylesheetHrefs(html)
    const stylesheetStatuses = await Promise.all(hrefs.map(async (href) => ({ href, status: (await fetch(new URL(href, url))).status })))
    assertNoProblems([
        ...inspectRenderedHtml(html),
        ...(hrefs.length > 0 ? [] : ['HTML 에 /_next/static CSS 링크가 없습니다.']),
        ...stylesheetStatuses.filter(({ status }) => status !== HTTP_OK).map(({ href, status }) => `GET ${href} 응답 ${status}`),
    ])
}

const inspectBuildOutput = async (consumerDir: string) => {
    const cssFiles = (await collectFiles(path.join(consumerDir, '.next', 'static'))).filter((filePath) => filePath.endsWith('.css'))
    if (cssFiles.length === 0) {
        throw new Error('.next/static 아래에 CSS 산출물이 없습니다.')
    }
    const css = (await Promise.all(cssFiles.map((filePath) => readFile(filePath, 'utf8')))).join('\n')
    const html = await readFile(path.join(consumerDir, '.next', 'server', 'app', 'index.html'), 'utf8')
    assertNoProblems([...inspectBuiltCss(css), ...inspectRenderedHtml(html)])
}

const serveAndCheck = async (consumerDir: string) => {
    const port = findFreePort()
    const url = `http://127.0.0.1:${port}/`
    const server = Bun.spawn([path.join(consumerDir, 'node_modules', '.bin', 'next'), 'start', '-H', '127.0.0.1', '-p', String(port)], {
        cwd: consumerDir,
        env: BASE_ENV,
        stdout: 'ignore',
        stderr: 'inherit',
    })

    try {
        await runStage('serve', async () => {
            await waitForServer(url, server)
            await checkServedPage(url)
        })
        await runStage('browser', async () => {
            const output = await runCommand([path.join(consumerDir, 'node_modules', '@playwright', 'test', 'cli.js'), 'test'], consumerDir, {
                ...BASE_ENV,
                CONSUMER_BASE_URL: url,
            })
            console.log(tailLines(output))
        })
    } finally {
        server.kill()
        await server.exited
    }
}

/**
 * Packs the four packages, installs the tarballs into a copy of the consumer template in the OS temp directory, then type-checks,
 * builds, inspects the build output, serves the app and runs the template's Playwright spec against it with the repository's Playwright.
 * The temp directory is removed only on success.
 */
export const runConsumerSmoke = async (argv: readonly string[]) => {
    const { templateDir } = parseSmokeArgs(argv)
    const startedAt = performance.now()
    const consumerDir = await mkdtemp(path.join(tmpdir(), TEMP_DIR_PREFIX))
    console.log(`템플릿: ${templateDir}\n임시 소비자 프로젝트: ${consumerDir}`)

    try {
        const tarballs = await runStage('pack', () => packPackages())
        await runStage('copy', () =>
            cp(templateDir, consumerDir, { recursive: true, filter: (source) => !COPY_EXCLUDED_NAMES.has(path.basename(source)) }),
        )
        await runStage('install', async () => {
            await runCommand([process.execPath, 'add', ...tarballs.map(({ filePath }) => filePath)], consumerDir)
            await linkRepositoryPlaywright(consumerDir)
        })
        await runStage('typecheck', async () => {
            await runCommand([path.join(consumerDir, 'node_modules', '.bin', 'next'), 'typegen'], consumerDir)
            await runCommand([path.join(consumerDir, 'node_modules', '.bin', 'tsc'), '--noEmit'], consumerDir)
        })
        await runStage('build', () => runCommand([path.join(consumerDir, 'node_modules', '.bin', 'next'), 'build', '--webpack'], consumerDir))
        await runStage('artifacts', () => inspectBuildOutput(consumerDir))
        await serveAndCheck(consumerDir)
    } catch (error: unknown) {
        console.error(`\n소비자 검증 실패 (${formatSeconds(performance.now() - startedAt)})`)
        console.error(error instanceof Error ? error.message : String(error))
        console.error(`\n임시 디렉터리를 남겼습니다: ${consumerDir}`)
        process.exitCode = 1

        return
    }

    await rm(consumerDir, { recursive: true, force: true })
    console.log(`\n소비자 검증 통과 (${formatSeconds(performance.now() - startedAt)}). 임시 디렉터리를 정리했습니다.`)
}

if (import.meta.main) {
    try {
        await runConsumerSmoke(process.argv.slice(2))
    } catch (error: unknown) {
        console.error(error instanceof Error ? error.message : String(error))
        process.exitCode = 1
    }
}
