import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import { existsSync, realpathSync } from 'node:fs'
import { appendFile, mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { isRecord } from './lib/is-record'

const ROOT_DIR = path.resolve(import.meta.dir, '..')
const INSTALLER_PATH = path.join(ROOT_DIR, 'distribution', 'install.sh')
const BUNDLE_NAME = 'sharpening-skills'
const ZIP_FILE_NAME = `${BUNDLE_NAME}.zip`
const CHECKSUM_FILE_NAME = `${ZIP_FILE_NAME}.sha256`
const MANIFEST_TEXT_FILE_NAME = 'manifest.txt'
const MANIFEST_JSON_FILE_NAME = 'manifest.json'
const INSTALLER_FILE_NAME = 'install.sh'
const SKILLS_DIR_NAME = 'skills'
const REFERENCES_DIR_NAME = 'references'
const SKILL_FILE_NAME = 'SKILL.md'
const MARKER_FILE_NAME = '.sharpening-skills'
const MARKER_SOURCE = 'sharpening-skills'
const MANIFEST_FORMAT = 1
const OLD_VERSION = '0.1.0'
const NEW_VERSION = '0.2.0'
const COMMIT_SHA = '0123456789abcdef0123456789abcdef01234567'
const REFERENCE_PATH = 'docs/ai/RULES.md'
const SETUP_SKILL = 'sharpening-setup'
const UI_SKILL = 'sharpening-ui'
const TEST_SKILLS = [
    { name: SETUP_SKILL, title: 'Setup', summary: 'Install and configure the Sharpening packages in a project.', references: [] },
    { name: UI_SKILL, title: 'UI', summary: 'Build screens that follow the Sharpening design rules.', references: [REFERENCE_PATH] },
] as const
const UNSAFE_SKILL_LINE = `skill=../escape\tEscape\tTries to leave the skills folder.`
const CLAUDE_SKILLS_PATH = path.join('.claude', 'skills')
const AGENTS_SKILLS_PATH = path.join('.agents', 'skills')
const OPENCODE_PROJECT_SKILLS_PATH = path.join('.opencode', 'skills')
const OPENCODE_USER_SKILLS_PATH = path.join('.config', 'opencode', 'skills')
const SITE_NAMES = { old: 'v1', current: 'v2', tampered: 'tampered', unsafe: 'unsafe', traversal: 'traversal', symlink: 'symlink' } as const
const HOST = '127.0.0.1'
const NOT_FOUND_STATUS = 404
const SYSTEM_PATH = '/usr/bin:/bin:/usr/sbin:/sbin'
const SHELL_CANDIDATES = ['/bin/sh', '/bin/dash', '/usr/bin/dash', '/bin/bash']
const POSIX_MODE_FLAG = '--posix'
const PIPED_INSTALL_SCRIPT = 'url=$1; shift; curl -fsSL "$url" | "$@"'
const INSTALLER_LOCALE = 'C'
const BASH_SHELL_NAME = 'bash'
const ZIP_COMMAND = Bun.which('zip', { PATH: SYSTEM_PATH })
const CURL_COMMAND = Bun.which('curl', { PATH: SYSTEM_PATH })
const PYTHON_COMMAND = Bun.which('python3', { PATH: SYSTEM_PATH })
const BSDTAR_COMMAND = Bun.which('bsdtar', { PATH: SYSTEM_PATH })
const ZIP_SKIP_REASON = 'zip CLI 가 없어 테스트용 묶음을 만들 수 없으므로 설치 스크립트 실행 테스트를 건너뜁니다.'
const PYTHON_SKIP_REASON = 'python3 가 없어 의사 터미널(pty)로 대화형 화면을 구동하는 테스트를 건너뜁니다.'
const ZIP_FLAGS = { plain: '-qrX', traversal: '-qrX', symlink: '-qrXy' } as const
const TRAVERSAL_FILE_NAME = 'escaped.txt'
const SYMLINK_NAME = 'outside-link'
const SYMLINK_TARGET = 'SKILL.md'
const FAKE_UNZIP_SCRIPT = '#!/bin/sh\necho "unzip: unrecognized option: Z" >&2\nexit 1\n'
const EXECUTABLE_MODE = 0o755
const TRAILING_SLASH_PATTERN = /\/$/
const EXIT_SIGINT = 130
const EXIT_SIGQUIT = 131
const KEY = { enter: '\r', yes: 'y', quit: 'q', interrupt: '\x03', terminalQuit: '\x1c' } as const
const TUI_TERM = 'xterm'
const TUI_ROWS = 30
const TUI_COLUMNS = 100
const TUI_TIMEOUT_SECONDS = 30
const TUI_RESULT_FILE_NAME = 'tui-result.json'
const TUI_DRIVER = String.raw`
import fcntl, json, os, pty, re, select, signal, struct, subprocess, sys, termios, time

spec = json.loads(sys.argv[1])
pid, fd = pty.fork()
if pid == 0:
    try:
        signal.signal(signal.SIGINT, lambda *_: None)
        signal.signal(signal.SIGQUIT, lambda *_: None)
        before = termios.tcgetattr(0)
        child = subprocess.Popen(spec['command'], stdin=subprocess.PIPE, cwd=spec['cwd'], env=spec['env'])
        try:
            with open(spec['installer'], 'rb') as source:
                child.stdin.write(source.read())
            child.stdin.close()
        except OSError:
            pass
        code = child.wait()
        after = termios.tcgetattr(0)
        keep = ~getattr(termios, 'PENDIN', 0)
        restored = before[:3] == after[:3] and before[3] & keep == after[3] & keep and before[4:] == after[4:]
        with open(spec['result'], 'w') as target:
            json.dump({'code': code, 'restored': restored}, target)
    finally:
        os._exit(0)

fcntl.ioctl(fd, termios.TIOCSWINSZ, struct.pack('HHHH', spec['rows'], spec['cols'], 0, 0))
chunks = []
escape = re.compile(rb'\x1b(\[[0-?]*[ -/]*[@-~]|[@-_])')


def pump(timeout):
    ready, _, _ = select.select([fd], [], [], timeout)
    if not ready:
        return True
    try:
        data = os.read(fd, 65536)
    except OSError:
        return False
    chunks.append(data)
    return bool(data)


def text(start=0):
    return escape.sub(b'', b''.join(chunks)[start:]).decode('utf-8', 'replace')


deadline = time.monotonic() + spec['timeout']
alive = True
missing = None
for pattern, key in spec['steps']:
    mark = sum(len(chunk) for chunk in chunks)
    while alive and pattern not in text(mark) and time.monotonic() < deadline:
        alive = pump(0.05)
    if pattern not in text(mark):
        missing = pattern
        break
    os.write(fd, key.encode())
while alive and time.monotonic() < deadline:
    alive = pump(0.05)
if alive:
    os.killpg(pid, signal.SIGKILL)
os.waitpid(pid, 0)
raw = b''.join(chunks)
result = None
if os.path.exists(spec['result']):
    with open(spec['result']) as source:
        result = json.load(source)
print(json.dumps({
    'missing': missing,
    'timedOut': alive,
    'result': result,
    'cursorShown': raw.rfind(b'\x1b[?25h') > raw.rfind(b'\x1b[?25l'),
    'autowrapOn': raw.rfind(b'\x1b[?7h') >= raw.rfind(b'\x1b[?7l'),
    'text': text(),
}))
`
const EXIT_SUCCESS = 0
const EXIT_FAILURE = 1
const EXIT_USAGE = 2
const TEST_TIMEOUT_MS = 60_000
const ISO_UTC_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/
const LINE_BREAK = '\n'
const TAB = '\t'
const KEY_VALUE_SEPARATOR = '='
const TAMPER_BYTES = 'tampered'
const OWN_SKILL_TEXT = 'my own skill, not from the installer\n'
const HAND_MADE_SKILL = 'hand-made'
const FOREIGN_MARKER_SKILL = 'sharpening-extra'
const FOREIGN_MARKER_TEXT = `name=${FOREIGN_MARKER_SKILL}\nversion=${OLD_VERSION}\nsource=another-installer\n`

const toTestShells = () => {
    const seen = new Set<string>()

    return SHELL_CANDIDATES.filter(existsSync).flatMap((candidate) => {
        const resolved = realpathSync(candidate)

        if (seen.has(resolved)) {
            return []
        }

        seen.add(resolved)

        if (path.basename(candidate) === BASH_SHELL_NAME) {
            return [{ label: `${candidate} ${POSIX_MODE_FLAG}`, command: [candidate, POSIX_MODE_FLAG] }]
        }

        return [{ label: candidate, command: [candidate] }]
    })
}

const TEST_SHELLS = toTestShells()

type TestShell = (typeof TEST_SHELLS)[number]

let workRoot = ''
let siteRoot = ''
let server: ReturnType<typeof Bun.serve> | undefined

const toSkillMarkdown = (name: string, version: string) => `---\nname: ${name}\ndescription: Test skill ${name}.\n---\n\nVersion ${version}.\n`

const toManifestLines = (version: string, zip?: { sha256: string; bytes: number }) => [
    `format=${MANIFEST_FORMAT}`,
    `name=${BUNDLE_NAME}`,
    `version=${version}`,
    `commit=${COMMIT_SHA}`,
    `zip=${ZIP_FILE_NAME}`,
    ...(zip === undefined ? [] : [`sha256=${zip.sha256}`, `bytes=${zip.bytes}`]),
    ...TEST_SKILLS.map(({ name, title, summary }) => [`skill=${name}`, title, summary].join(TAB)),
]

const toManifestJson = (version: string, zip?: { sha256: string; bytes: number }) =>
    JSON.stringify({
        format: MANIFEST_FORMAT,
        name: BUNDLE_NAME,
        version,
        commit: COMMIT_SHA,
        zip: zip === undefined ? { file: ZIP_FILE_NAME } : { file: ZIP_FILE_NAME, ...zip },
        skills: TEST_SKILLS.map(({ name, title, summary }) => ({ name, title, summary })),
    })

const writeLines = (filePath: string, lines: string[]) => writeFile(filePath, `${lines.join(LINE_BREAK)}${LINE_BREAK}`)

const runCommand = async (command: string[], cwd: string) => {
    const child = Bun.spawn(command, { cwd, stdin: 'ignore', stdout: 'pipe', stderr: 'pipe' })
    const [exitCode, stderr] = await Promise.all([child.exited, new Response(child.stderr).text()])

    if (exitCode !== EXIT_SUCCESS) {
        throw new Error(`${command.join(' ')} 실패 (exit ${exitCode})\n${stderr}`)
    }
}

const stageBundle = async (version: string) => {
    const stageDir = await mkdtemp(path.join(workRoot, 'stage-'))
    const bundleDir = path.join(stageDir, BUNDLE_NAME)

    for (const skill of TEST_SKILLS) {
        const skillDir = path.join(bundleDir, SKILLS_DIR_NAME, skill.name)
        await mkdir(skillDir, { recursive: true })
        await writeFile(path.join(skillDir, SKILL_FILE_NAME), toSkillMarkdown(skill.name, version))

        for (const reference of skill.references) {
            const referencePath = path.join(skillDir, REFERENCES_DIR_NAME, reference)
            await mkdir(path.dirname(referencePath), { recursive: true })
            await writeFile(referencePath, `Reference ${reference} for ${version}.\n`)
        }
    }

    await writeLines(path.join(bundleDir, MANIFEST_TEXT_FILE_NAME), toManifestLines(version))
    await writeFile(path.join(bundleDir, MANIFEST_JSON_FILE_NAME), toManifestJson(version))

    return stageDir
}

const createSite = async (siteName: string, version: string, variant: keyof typeof ZIP_FLAGS = 'plain') => {
    const siteDir = path.join(siteRoot, siteName)
    const zipPath = path.join(siteDir, ZIP_FILE_NAME)
    const stageDir = await stageBundle(version)
    await rm(siteDir, { recursive: true, force: true })
    await mkdir(siteDir, { recursive: true })

    if (variant === 'symlink') {
        await symlink(SYMLINK_TARGET, path.join(stageDir, BUNDLE_NAME, SKILLS_DIR_NAME, UI_SKILL, SYMLINK_NAME))
    }

    await runCommand([ZIP_COMMAND ?? 'zip', ZIP_FLAGS[variant], zipPath, BUNDLE_NAME], stageDir)

    if (variant === 'traversal') {
        await writeFile(path.join(stageDir, TRAVERSAL_FILE_NAME), OWN_SKILL_TEXT)
        await runCommand([ZIP_COMMAND ?? 'zip', '-qX', zipPath, `../${TRAVERSAL_FILE_NAME}`], path.join(stageDir, BUNDLE_NAME))
    }

    const zipBytes = await Bun.file(zipPath).bytes()
    const zip = { sha256: new Bun.CryptoHasher('sha256').update(zipBytes).digest('hex'), bytes: zipBytes.length }
    await writeFile(path.join(siteDir, CHECKSUM_FILE_NAME), `${zip.sha256}  ${ZIP_FILE_NAME}${LINE_BREAK}`)
    await writeLines(path.join(siteDir, MANIFEST_TEXT_FILE_NAME), toManifestLines(version, zip))
    await writeFile(path.join(siteDir, MANIFEST_JSON_FILE_NAME), toManifestJson(version, zip))
    await writeFile(path.join(siteDir, INSTALLER_FILE_NAME), await readFile(INSTALLER_PATH))

    return siteDir
}

const serveSiteFile = async (request: Request) => {
    const requestPath = decodeURIComponent(new URL(request.url).pathname)
    const filePath = path.resolve(siteRoot, `.${requestPath}`)

    if (!filePath.startsWith(`${siteRoot}${path.sep}`)) {
        return new Response(null, { status: NOT_FOUND_STATUS })
    }

    const file = Bun.file(filePath)

    if (!(await file.exists())) {
        return new Response(null, { status: NOT_FOUND_STATUS })
    }

    return new Response(file)
}

const toBaseUrl = (siteName: string) => {
    if (server === undefined) {
        throw new Error('테스트 서버가 시작되지 않았습니다')
    }

    return new URL(`/${siteName}/`, server.url).href
}

const createCase = async (projectName = 'project') => {
    const root = await mkdtemp(path.join(workRoot, 'case-'))
    const home = path.join(root, 'home')
    const project = path.join(root, projectName)
    const temp = path.join(root, 'tmp')
    await Promise.all([home, project, temp].map((directory) => mkdir(directory, { recursive: true })))

    return { root, home, project, temp }
}

type TestCase = Awaited<ReturnType<typeof createCase>>
type InstallerResult = Awaited<ReturnType<typeof spawnInstaller>>

const spawnInstaller = async (command: string[], testCase: TestCase, cwd = testCase.project, env: Record<string, string> = {}) => {
    const child = Bun.spawn(command, {
        cwd,
        env: { PATH: SYSTEM_PATH, HOME: testCase.home, TMPDIR: testCase.temp, LANG: INSTALLER_LOCALE, ...env },
        stdin: 'ignore',
        stdout: 'pipe',
        stderr: 'pipe',
        detached: true,
    })
    const [exitCode, stdout, stderr] = await Promise.all([child.exited, new Response(child.stdout).text(), new Response(child.stderr).text()])

    return { exitCode, stdout, stderr }
}

const runInstaller = (shell: TestShell, testCase: TestCase, args: string[], cwd = testCase.project, env: Record<string, string> = {}) =>
    spawnInstaller([...shell.command, INSTALLER_PATH, ...args], testCase, cwd, env)

const toTuiReport = (stdout: string) => {
    const report: unknown = JSON.parse(stdout)

    if (!isRecord(report) || !isRecord(report.result) || typeof report.text !== 'string') {
        throw new Error(`pty 구동 결과를 읽지 못했습니다\n${stdout}`)
    }

    return {
        state: {
            missing: report.missing,
            timedOut: report.timedOut,
            code: report.result.code,
            restored: report.result.restored,
            cursorShown: report.cursorShown,
            autowrapOn: report.autowrapOn,
        },
        text: report.text,
    }
}

const runTuiInstaller = async (shell: TestShell, testCase: TestCase, args: string[], steps: ReadonlyArray<readonly [string, string]>) => {
    const resultPath = path.join(testCase.root, TUI_RESULT_FILE_NAME)
    await rm(resultPath, { force: true })
    const spec = {
        command: [...shell.command, '-s', '--', ...args],
        installer: INSTALLER_PATH,
        cwd: testCase.project,
        env: { PATH: SYSTEM_PATH, HOME: testCase.home, TMPDIR: testCase.temp, LANG: INSTALLER_LOCALE, TERM: TUI_TERM },
        steps,
        result: resultPath,
        rows: TUI_ROWS,
        cols: TUI_COLUMNS,
        timeout: TUI_TIMEOUT_SECONDS,
    }
    const child = Bun.spawn([PYTHON_COMMAND ?? 'python3', '-I', '-c', TUI_DRIVER, JSON.stringify(spec)], {
        stdin: 'ignore',
        stdout: 'pipe',
        stderr: 'pipe',
        detached: true,
    })
    const [exitCode, stdout, stderr] = await Promise.all([child.exited, new Response(child.stdout).text(), new Response(child.stderr).text()])

    if (exitCode !== EXIT_SUCCESS) {
        throw new Error(`pty 구동 스크립트 실패 (exit ${exitCode})\n${stderr}`)
    }

    return toTuiReport(stdout)
}

const toTuiState = (code: number) => ({ missing: null, timedOut: false, code, restored: true, cursorShown: true, autowrapOn: true })

const runPipedInstaller = (shell: TestShell, testCase: TestCase, args: string[]) =>
    spawnInstaller(
        [
            '/bin/sh',
            '-c',
            PIPED_INSTALL_SCRIPT,
            'sh',
            `${toBaseUrl(SITE_NAMES.current)}${INSTALLER_FILE_NAME}`,
            ...shell.command,
            '-s',
            '--',
            ...args,
        ],
        testCase,
    )

const readMarker = async (skillDir: string) => {
    const text = await readFile(path.join(skillDir, MARKER_FILE_NAME), 'utf8')

    return Object.fromEntries(
        text
            .split(LINE_BREAK)
            .filter((line) => line.includes(KEY_VALUE_SEPARATOR))
            .map((line) => [line.slice(0, line.indexOf(KEY_VALUE_SEPARATOR)), line.slice(line.indexOf(KEY_VALUE_SEPARATOR) + 1)]),
    )
}

const expectInstalledSkill = async (skillsDir: string, skillName: string, version: string) => {
    const skillDir = path.join(skillsDir, skillName)
    const marker = await readMarker(skillDir)
    expect(await readFile(path.join(skillDir, SKILL_FILE_NAME), 'utf8')).toBe(toSkillMarkdown(skillName, version))
    expect(marker).toMatchObject({ name: skillName, version, commit: COMMIT_SHA, source: MARKER_SOURCE })
    expect(marker.installed_at ?? '').toMatch(ISO_UTC_PATTERN)
}

const expectEmptyDirectory = async (directory: string) => {
    expect(await readdir(directory)).toEqual([])
}

const expectSuccess = (result: InstallerResult) => {
    expect({ exitCode: result.exitCode, stderr: result.stderr }).toEqual({ exitCode: EXIT_SUCCESS, stderr: '' })
}

beforeAll(async () => {
    workRoot = realpathSync(await mkdtemp(path.join(tmpdir(), 'sharpening-skills-installer-')))
    siteRoot = path.join(workRoot, 'site')
    await mkdir(siteRoot, { recursive: true })
    server = Bun.serve({ hostname: HOST, port: 0, fetch: serveSiteFile })

    if (ZIP_COMMAND === null) {
        console.warn(ZIP_SKIP_REASON)
        return
    }

    await createSite(SITE_NAMES.old, OLD_VERSION)
    await createSite(SITE_NAMES.current, NEW_VERSION)
    const tamperedDir = await createSite(SITE_NAMES.tampered, NEW_VERSION)
    await appendFile(path.join(tamperedDir, ZIP_FILE_NAME), TAMPER_BYTES)
    const unsafeDir = await createSite(SITE_NAMES.unsafe, NEW_VERSION)
    await appendFile(path.join(unsafeDir, MANIFEST_TEXT_FILE_NAME), `${UNSAFE_SKILL_LINE}${LINE_BREAK}`)
    await createSite(SITE_NAMES.traversal, NEW_VERSION, 'traversal')
    await createSite(SITE_NAMES.symlink, NEW_VERSION, 'symlink')

    if (PYTHON_COMMAND === null) {
        console.warn(PYTHON_SKIP_REASON)
    }
})

afterAll(async () => {
    await server?.stop(true)

    if (workRoot !== '') {
        await rm(workRoot, { recursive: true, force: true })
    }
})

describe('설치 스크립트 정적 검사', () => {
    test('첫 줄은 #!/bin/sh 이고 마지막 실행 줄은 main 호출 하나다', async () => {
        const lines = (await readFile(INSTALLER_PATH, 'utf8')).trimEnd().split(LINE_BREAK)
        expect(lines[0]).toBe('#!/bin/sh')
        expect(lines.at(-1)).toBe('main "$@"')
    })

    test('기본 주소는 배포 주소이고 eval 과 sudo 를 쓰지 않는다', async () => {
        const source = await readFile(INSTALLER_PATH, 'utf8')
        expect(source).toContain("DEFAULT_BASE_URL='https://b-hs.github.io/Sharpening/'")
        expect(source.match(/\b(?:eval|sudo)\b/g)).toBeNull()
    })
})

describe.skipIf(ZIP_COMMAND === null)('설치 스크립트 실행', () => {
    for (const shell of TEST_SHELLS) {
        describe(shell.label, () => {
            test(
                '프로젝트 범위에 Claude Code 와 Gemini CLI 를 고르면 두 경로에 설치하고 표시 파일을 쓴다',
                async () => {
                    const testCase = await createCase()
                    const result = await runInstaller(shell, testCase, ['--yes', '--tools', 'claude,gemini', '--base-url', toBaseUrl(SITE_NAMES.old)])
                    expectSuccess(result)

                    for (const skillsPath of [CLAUDE_SKILLS_PATH, AGENTS_SKILLS_PATH]) {
                        for (const skill of TEST_SKILLS) {
                            await expectInstalledSkill(path.join(testCase.project, skillsPath), skill.name, OLD_VERSION)
                        }

                        expect(existsSync(path.join(testCase.project, skillsPath, UI_SKILL, REFERENCES_DIR_NAME, REFERENCE_PATH))).toBe(true)
                    }

                    expect(existsSync(path.join(testCase.project, OPENCODE_PROJECT_SKILLS_PATH))).toBe(false)
                    expect(existsSync(path.join(testCase.home, '.claude'))).toBe(false)
                    await expectEmptyDirectory(testCase.temp)
                },
                TEST_TIMEOUT_MS,
            )

            test(
                '같은 명령을 다시 실행하면 새 버전으로 갱신한다',
                async () => {
                    const testCase = await createCase()
                    const liveSite = `live-${path.basename(testCase.root)}`
                    const args = ['--yes', '--tools', 'claude', '--base-url', toBaseUrl(liveSite)]
                    await createSite(liveSite, OLD_VERSION)
                    expectSuccess(await runInstaller(shell, testCase, args))
                    await createSite(liveSite, NEW_VERSION)
                    const result = await runInstaller(shell, testCase, args)
                    expectSuccess(result)
                    expect(result.stdout).toContain(`${OLD_VERSION} -> ${NEW_VERSION}`)

                    for (const skill of TEST_SKILLS) {
                        await expectInstalledSkill(path.join(testCase.project, CLAUDE_SKILLS_PATH), skill.name, NEW_VERSION)
                    }

                    expect((await readdir(path.join(testCase.project, CLAUDE_SKILLS_PATH))).sort()).toEqual([SETUP_SKILL, UI_SKILL])
                },
                TEST_TIMEOUT_MS,
            )

            test(
                '표시 파일이 없는 같은 이름 폴더는 건너뛰고 --force 일 때만 바꾼다',
                async () => {
                    const testCase = await createCase()
                    const ownSkillDir = path.join(testCase.project, CLAUDE_SKILLS_PATH, UI_SKILL)
                    const args = ['--yes', '--tools', 'claude', '--base-url', toBaseUrl(SITE_NAMES.current)]
                    await mkdir(ownSkillDir, { recursive: true })
                    await writeFile(path.join(ownSkillDir, SKILL_FILE_NAME), OWN_SKILL_TEXT)
                    const skipped = await runInstaller(shell, testCase, args)
                    expectSuccess(skipped)
                    expect(skipped.stdout).toContain('skipped')
                    expect(await readFile(path.join(ownSkillDir, SKILL_FILE_NAME), 'utf8')).toBe(OWN_SKILL_TEXT)
                    expect(existsSync(path.join(ownSkillDir, MARKER_FILE_NAME))).toBe(false)
                    await expectInstalledSkill(path.join(testCase.project, CLAUDE_SKILLS_PATH), SETUP_SKILL, NEW_VERSION)
                    const forced = await runInstaller(shell, testCase, [...args, '--force'])
                    expectSuccess(forced)
                    expect(forced.stdout).toContain('replaced')
                    await expectInstalledSkill(path.join(testCase.project, CLAUDE_SKILLS_PATH), UI_SKILL, NEW_VERSION)
                },
                TEST_TIMEOUT_MS,
            )

            test(
                'sha256 이 맞지 않는 묶음은 아무것도 설치하지 않고 실패한다',
                async () => {
                    const testCase = await createCase()
                    const result = await runInstaller(shell, testCase, [
                        '--yes',
                        '--tools',
                        'claude,gemini',
                        '--base-url',
                        toBaseUrl(SITE_NAMES.tampered),
                    ])
                    expect(result.exitCode).toBe(EXIT_FAILURE)
                    expect(result.stderr).toContain('does not match its checksum')
                    await expectEmptyDirectory(testCase.project)
                    await expectEmptyDirectory(testCase.temp)
                },
                TEST_TIMEOUT_MS,
            )

            test(
                '묶음 밖 경로나 심볼릭 링크가 든 zip 은 아무것도 설치하지 않고 실패한다',
                async () => {
                    const cases = [
                        [SITE_NAMES.traversal, 'unexpected path'],
                        [SITE_NAMES.symlink, 'symbolic links'],
                    ] as const

                    for (const [siteName, message] of cases) {
                        const testCase = await createCase()
                        const result = await runInstaller(shell, testCase, ['--yes', '--tools', 'claude', '--base-url', toBaseUrl(siteName)])
                        expect({ siteName, exitCode: result.exitCode }).toEqual({ siteName, exitCode: EXIT_FAILURE })
                        expect(result.stderr).toContain(message)
                        await expectEmptyDirectory(testCase.project)
                        await expectEmptyDirectory(testCase.temp)
                    }
                },
                TEST_TIMEOUT_MS,
            )

            test.skipIf(BSDTAR_COMMAND === null && PYTHON_COMMAND === null)(
                'unzip 이 목록을 읽지 못하면 다음 풀기 도구로 넘어가 설치한다',
                async () => {
                    const testCase = await createCase()
                    const fakeBinDir = path.join(testCase.root, 'bin')
                    await mkdir(fakeBinDir)
                    await writeFile(path.join(fakeBinDir, 'unzip'), FAKE_UNZIP_SCRIPT, { mode: EXECUTABLE_MODE })
                    const result = await runInstaller(
                        shell,
                        testCase,
                        ['--yes', '--tools', 'claude', '--base-url', toBaseUrl(SITE_NAMES.current)],
                        testCase.project,
                        { PATH: `${fakeBinDir}:${SYSTEM_PATH}` },
                    )
                    expectSuccess(result)

                    for (const skill of TEST_SKILLS) {
                        await expectInstalledSkill(path.join(testCase.project, CLAUDE_SKILLS_PATH), skill.name, NEW_VERSION)
                    }

                    expect(existsSync(path.join(testCase.project, CLAUDE_SKILLS_PATH, UI_SKILL, REFERENCES_DIR_NAME, REFERENCE_PATH))).toBe(true)
                    await expectEmptyDirectory(testCase.temp)
                },
                TEST_TIMEOUT_MS,
            )

            test(
                '형식이 잘못된 manifest 의 skill 이름은 받아들이지 않는다',
                async () => {
                    const testCase = await createCase()
                    const result = await runInstaller(shell, testCase, ['--yes', '--tools', 'claude', '--base-url', toBaseUrl(SITE_NAMES.unsafe)])
                    expect(result.exitCode).toBe(EXIT_FAILURE)
                    expect(result.stderr).toContain('manifest is not valid')
                    await expectEmptyDirectory(testCase.project)
                },
                TEST_TIMEOUT_MS,
            )

            test(
                '--uninstall 은 표시 파일이 있는 폴더만 지운다',
                async () => {
                    const testCase = await createCase()
                    const claudeDir = path.join(testCase.project, CLAUDE_SKILLS_PATH)
                    const agentsDir = path.join(testCase.project, AGENTS_SKILLS_PATH)
                    expectSuccess(
                        await runInstaller(shell, testCase, ['--yes', '--tools', 'claude,gemini', '--base-url', toBaseUrl(SITE_NAMES.current)]),
                    )
                    await mkdir(path.join(claudeDir, HAND_MADE_SKILL), { recursive: true })
                    await writeFile(path.join(claudeDir, HAND_MADE_SKILL, SKILL_FILE_NAME), OWN_SKILL_TEXT)
                    await mkdir(path.join(agentsDir, FOREIGN_MARKER_SKILL), { recursive: true })
                    await writeFile(path.join(agentsDir, FOREIGN_MARKER_SKILL, MARKER_FILE_NAME), FOREIGN_MARKER_TEXT)
                    const partial = await runInstaller(shell, testCase, ['--uninstall', '--yes', '--skills', UI_SKILL])
                    expectSuccess(partial)
                    expect((await readdir(claudeDir)).sort()).toEqual([HAND_MADE_SKILL, SETUP_SKILL])
                    const full = await runInstaller(shell, testCase, ['--uninstall', '--yes'])
                    expectSuccess(full)
                    expect(await readdir(claudeDir)).toEqual([HAND_MADE_SKILL])
                    expect(await readdir(agentsDir)).toEqual([FOREIGN_MARKER_SKILL])
                    await expectEmptyDirectory(testCase.temp)
                },
                TEST_TIMEOUT_MS,
            )

            test(
                '터미널 없이 --yes 를 주지 않으면 사용법을 보여 주고 실패한다',
                async () => {
                    const testCase = await createCase()
                    const result = await runInstaller(shell, testCase, ['--tools', 'claude', '--base-url', toBaseUrl(SITE_NAMES.current)])
                    expect(result.exitCode).toBe(EXIT_USAGE)
                    expect(result.stderr).toContain('No terminal is available')
                    expect(result.stderr).toContain('Usage:')
                    expect(result.stdout).toBe('')
                    await expectEmptyDirectory(testCase.project)
                },
                TEST_TIMEOUT_MS,
            )

            test(
                '사용자 범위는 HOME 아래에 설치하고 OpenCode 만 고르면 ~/.config/opencode/skills 를 쓴다',
                async () => {
                    const testCase = await createCase()
                    expectSuccess(
                        await runInstaller(shell, testCase, [
                            '--yes',
                            '--scope',
                            'user',
                            '--tools',
                            'claude,gemini,opencode',
                            '--base-url',
                            toBaseUrl(SITE_NAMES.current),
                        ]),
                    )

                    for (const skillsPath of [CLAUDE_SKILLS_PATH, AGENTS_SKILLS_PATH]) {
                        for (const skill of TEST_SKILLS) {
                            await expectInstalledSkill(path.join(testCase.home, skillsPath), skill.name, NEW_VERSION)
                        }
                    }

                    expect(existsSync(path.join(testCase.home, OPENCODE_USER_SKILLS_PATH))).toBe(false)
                    const openCodeOnly = await createCase()
                    expectSuccess(
                        await runInstaller(shell, openCodeOnly, [
                            '--yes',
                            '--scope=user',
                            '--tools=opencode',
                            '--skills',
                            UI_SKILL,
                            '--base-url',
                            toBaseUrl(SITE_NAMES.current),
                        ]),
                    )
                    await expectInstalledSkill(path.join(openCodeOnly.home, OPENCODE_USER_SKILLS_PATH), UI_SKILL, NEW_VERSION)
                    expect(await readdir(path.join(openCodeOnly.home, OPENCODE_USER_SKILLS_PATH))).toEqual([UI_SKILL])
                    await expectEmptyDirectory(testCase.project)
                    await expectEmptyDirectory(openCodeOnly.project)
                },
                TEST_TIMEOUT_MS,
            )

            test(
                '알 수 없는 옵션이나 값은 사용법과 함께 실패한다',
                async () => {
                    const testCase = await createCase()
                    const invalidArgs = [
                        ['--bogus'],
                        ['--yes=1'],
                        ['--scope', 'everywhere'],
                        ['--tools', 'claude,vim'],
                        ['--base-url', 'http://example.com/'],
                        ['--dir'],
                    ]

                    for (const args of invalidArgs) {
                        const result = await runInstaller(shell, testCase, args)
                        expect({ args, exitCode: result.exitCode }).toEqual({ args, exitCode: EXIT_USAGE })
                        expect(result.stderr).toContain('Usage:')
                    }

                    await expectEmptyDirectory(testCase.project)
                },
                TEST_TIMEOUT_MS,
            )

            test(
                '공백이 든 --dir 에도 설치한다',
                async () => {
                    const testCase = await createCase('my project')
                    const result = await runInstaller(
                        shell,
                        testCase,
                        ['--yes', '--tools', 'gemini', '--dir', testCase.project, '--base-url', toBaseUrl(SITE_NAMES.current)],
                        testCase.root,
                    )
                    expectSuccess(result)

                    for (const skill of TEST_SKILLS) {
                        await expectInstalledSkill(path.join(testCase.project, AGENTS_SKILLS_PATH), skill.name, NEW_VERSION)
                    }

                    expect(result.stdout).toContain(`--dir '${realpathSync(testCase.project)}'`)
                },
                TEST_TIMEOUT_MS,
            )

            test(
                '--list 와 --version 은 manifest 의 skill 과 버전을 출력한다',
                async () => {
                    const testCase = await createCase()
                    const list = await runInstaller(shell, testCase, ['--list', '--base-url', toBaseUrl(SITE_NAMES.current)])
                    const version = await runInstaller(shell, testCase, ['--version', '--base-url', toBaseUrl(SITE_NAMES.current)])
                    expectSuccess(list)
                    expectSuccess(version)
                    expect(version.stdout).toBe(`${BUNDLE_NAME} ${NEW_VERSION}${LINE_BREAK}`)

                    for (const skill of TEST_SKILLS) {
                        expect(list.stdout).toContain(skill.name)
                        expect(list.stdout).toContain(skill.summary)
                    }
                },
                TEST_TIMEOUT_MS,
            )

            test(
                'SHARPENING_SKILLS_BASE_URL 은 끝 슬래시가 없어도 받고 --base-url 이 그보다 우선한다',
                async () => {
                    const testCase = await createCase()
                    const env = { SHARPENING_SKILLS_BASE_URL: toBaseUrl(SITE_NAMES.old).replace(TRAILING_SLASH_PATTERN, '') }
                    const fromEnv = await runInstaller(shell, testCase, ['--version'], testCase.project, env)
                    const fromOption = await runInstaller(
                        shell,
                        testCase,
                        ['--version', '--base-url', toBaseUrl(SITE_NAMES.current)],
                        testCase.project,
                        env,
                    )
                    expectSuccess(fromEnv)
                    expectSuccess(fromOption)
                    expect(fromEnv.stdout).toBe(`${BUNDLE_NAME} ${OLD_VERSION}${LINE_BREAK}`)
                    expect(fromOption.stdout).toBe(`${BUNDLE_NAME} ${NEW_VERSION}${LINE_BREAK}`)
                },
                TEST_TIMEOUT_MS,
            )

            test.skipIf(CURL_COMMAND === null)(
                'curl 로 받은 설치 스크립트를 파이프로 넘겨도 설치한다',
                async () => {
                    const testCase = await createCase()
                    const result = await runPipedInstaller(shell, testCase, [
                        '--yes',
                        '--tools',
                        'claude',
                        '--skills',
                        SETUP_SKILL,
                        '--base-url',
                        toBaseUrl(SITE_NAMES.current),
                    ])
                    expectSuccess(result)
                    await expectInstalledSkill(path.join(testCase.project, CLAUDE_SKILLS_PATH), SETUP_SKILL, NEW_VERSION)
                    expect(existsSync(path.join(testCase.project, CLAUDE_SKILLS_PATH, UI_SKILL))).toBe(false)
                },
                TEST_TIMEOUT_MS,
            )
        })
    }
})

describe.skipIf(ZIP_COMMAND === null || PYTHON_COMMAND === null)('설치 스크립트 대화형 화면(pty)', () => {
    for (const shell of TEST_SHELLS) {
        describe(shell.label, () => {
            test(
                '표준 입력이 파이프여도 단계마다 엔터와 y 로 설치하고 터미널 상태를 되돌린다',
                async () => {
                    const testCase = await createCase()
                    const report = await runTuiInstaller(
                        shell,
                        testCase,
                        ['--base-url', toBaseUrl(SITE_NAMES.current)],
                        [
                            ['Step 1 of 4', KEY.enter],
                            ['Step 2 of 4', KEY.enter],
                            ['Step 3 of 4', KEY.enter],
                            ['[Y/n]', KEY.yes],
                        ],
                    )
                    expect(report.state).toEqual(toTuiState(EXIT_SUCCESS))
                    expect(report.text).toContain('Done.')

                    for (const skill of TEST_SKILLS) {
                        await expectInstalledSkill(path.join(testCase.project, CLAUDE_SKILLS_PATH), skill.name, NEW_VERSION)
                    }

                    await expectEmptyDirectory(testCase.temp)
                },
                TEST_TIMEOUT_MS,
            )

            test(
                'q · Ctrl-C · Ctrl-\\ 로 끝내면 아무것도 바꾸지 않고 터미널 상태와 임시 폴더를 되돌린다',
                async () => {
                    const cases = [
                        { steps: [['Step 1 of 4', KEY.quit]], code: EXIT_FAILURE },
                        {
                            steps: [
                                ['Step 1 of 4', KEY.enter],
                                ['Step 2 of 4', KEY.interrupt],
                            ],
                            code: EXIT_SIGINT,
                        },
                        {
                            steps: [
                                ['Step 1 of 4', KEY.enter],
                                ['Step 2 of 4', KEY.enter],
                                ['Step 3 of 4', KEY.terminalQuit],
                            ],
                            code: EXIT_SIGQUIT,
                        },
                    ] as const

                    for (const { steps, code } of cases) {
                        const testCase = await createCase()
                        const report = await runTuiInstaller(shell, testCase, ['--base-url', toBaseUrl(SITE_NAMES.current)], steps)
                        expect(report.state).toEqual(toTuiState(code))
                        expect(report.text).toContain('Cancelled.')
                        await expectEmptyDirectory(testCase.project)
                        await expectEmptyDirectory(testCase.temp)
                    }
                },
                TEST_TIMEOUT_MS,
            )

            test(
                '대화형 제거는 제거 위치를 묻고 확인한 뒤 표시 파일이 있는 폴더를 지운다',
                async () => {
                    const testCase = await createCase()
                    expectSuccess(await runInstaller(shell, testCase, ['--yes', '--tools', 'claude', '--base-url', toBaseUrl(SITE_NAMES.current)]))
                    const report = await runTuiInstaller(
                        shell,
                        testCase,
                        ['--uninstall'],
                        [
                            ['Where should the skills be removed from?', KEY.enter],
                            ['[y/N]', KEY.yes],
                        ],
                    )
                    expect(report.state).toEqual(toTuiState(EXIT_SUCCESS))
                    expect(report.text).toContain('Removed 2 skill folders.')
                    await expectEmptyDirectory(path.join(testCase.project, CLAUDE_SKILLS_PATH))
                    await expectEmptyDirectory(testCase.temp)
                },
                TEST_TIMEOUT_MS,
            )
        })
    }
})
