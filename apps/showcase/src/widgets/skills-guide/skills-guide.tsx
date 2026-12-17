import { Fragment, type FC, type ReactNode } from 'react'
import {
    BUNDLED_SKILLS,
    SHARPENING_LICENSE_URL,
    SHARPENING_REPOSITORY_URL,
    SKILLS_BUNDLE_FILE,
    SKILLS_BUNDLE_RELEASE,
    SKILLS_BUNDLE_VERSION,
    SKILLS_INSTALL_COMMAND,
    SKILLS_INSTALL_WITH_OPTIONS_COMMAND,
} from '@entities/skills-bundle/skills-bundle.constant'
import { cn } from '@shared/lib/cn'
import { Badge } from '@shared/ui/badge'
import { Button } from '@shared/ui/button'
import { CodeBlock } from '@shared/ui/code-block'
import { GoToTopRail } from '@shared/ui/go-to-top'
import { Kbd } from '@shared/ui/kbd'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@shared/ui/table'
import { Typography } from '@shared/ui/typography'

const ROW_CLASS = 'flex flex-col gap-2 border-b border-border px-4 py-3 last:border-b-0'
const TEXT_ROW_CLASS = 'border-b border-border px-4 py-3 text-xs leading-relaxed text-muted-foreground last:border-b-0'
const NOTE_CLASS = 'text-xs leading-relaxed text-muted-foreground'
const FLUSH_CODE_BLOCK_CLASS = 'shrink-0 border-0 border-b border-border last:border-b-0'
const COUNT_CLASS = 'font-mono text-2xs text-muted-foreground tabular-nums'
const PARTIAL_SKILL_COUNT = 2

const PARTIAL_SKILL_NAMES = BUNDLED_SKILLS.slice(-PARTIAL_SKILL_COUNT)
    .map((skill) => skill.name)
    .join(',')

const SKILLS_CHECKSUM_COMMAND = [
    `curl -fsSLO ${SKILLS_BUNDLE_FILE.ZIP.url}`,
    `curl -fsSLO ${SKILLS_BUNDLE_FILE.CHECKSUM.url}`,
    `sha256sum -c ${SKILLS_BUNDLE_FILE.CHECKSUM.name}`,
].join('\n')

const SKILLS_DOWNLOAD_FIRST_COMMAND = [
    `curl -fsSL -o ${SKILLS_BUNDLE_FILE.INSTALL_SCRIPT.name} ${SKILLS_BUNDLE_FILE.INSTALL_SCRIPT.url}`,
    `sh ${SKILLS_BUNDLE_FILE.INSTALL_SCRIPT.name}`,
].join('\n')

const InlineCode: FC<{ children: ReactNode }> = ({ children }) => (
    <Typography variant='code' className='box-decoration-clone py-0 wrap-anywhere'>
        {children}
    </Typography>
)

const INSTALLER_STEPS = [
    { title: '범위', description: <>이 프로젝트(현재 폴더) 또는 사용자 계정(이 컴퓨터의 모든 프로젝트) 가운데 설치할 곳을 고릅니다.</> },
    {
        title: '도구',
        description: (
            <>
                Claude Code · OpenCode · Gemini CLI 가운데 skill 을 읽을 도구를 고릅니다. 이 컴퓨터에서 찾은 도구(없으면 Claude Code)가 미리 골라져
                있고, 도구마다 설치될 폴더를 함께 보여 줍니다.
            </>
        ),
    },
    { title: 'skill', description: <>설치할 skill 을 고릅니다. 처음에는 모든 skill 이 골라져 있습니다.</> },
    {
        title: '검토',
        description: (
            <>
                폴더마다 할 일(<InlineCode>install</InlineCode> · <InlineCode>update</InlineCode> · <InlineCode>reinstall</InlineCode> ·{' '}
                <InlineCode>replace</InlineCode> · <InlineCode>skip</InlineCode>)을 보여 주고, <InlineCode>Y/n</InlineCode> 으로 확정할 때만 파일을
                바꿉니다.
            </>
        ),
    },
] as const

const INSTALLER_KEYS = [
    { keys: ['Up', 'Down', 'k', 'j'], action: '이동' },
    { keys: ['Space'], action: '선택 · 해제' },
    { keys: ['a'], action: '모두 선택 · 해제' },
    { keys: ['Enter'], action: '다음 단계' },
    { keys: ['q', 'Esc'], action: '취소(아무것도 바꾸지 않음)' },
] as const

const NEXT_STEPS_BY_TOOL = [
    {
        tool: 'Claude Code',
        action: (
            <>
                새 세션을 열거나 열린 세션에서 <InlineCode>/reload-skills</InlineCode> 를 실행합니다.
            </>
        ),
    },
    { tool: 'OpenCode', action: <>OpenCode 를 다시 시작합니다.</> },
    {
        tool: 'Gemini CLI',
        action: (
            <>
                열린 세션에서 <InlineCode>/skills reload</InlineCode> 를 실행하거나 새 세션을 엽니다.
            </>
        ),
    },
] as const

const NON_INTERACTIVE_EXAMPLES = [
    {
        id: 'yes',
        description: <>질문 없이 현재 프로젝트에 모든 skill 을 이 컴퓨터에서 찾은 도구(없으면 Claude Code)용으로 설치합니다.</>,
        command: `${SKILLS_INSTALL_WITH_OPTIONS_COMMAND} --yes`,
    },
    {
        id: 'user-scope',
        description: <>사용자 범위(이 컴퓨터의 모든 프로젝트)에 Claude Code · OpenCode 용으로 skill {PARTIAL_SKILL_COUNT}개만 설치합니다.</>,
        command: `${SKILLS_INSTALL_WITH_OPTIONS_COMMAND} \\\n    --yes --scope user --tools claude,opencode --skills ${PARTIAL_SKILL_NAMES}`,
    },
    {
        id: 'list',
        description: <>받을 수 있는 skill 과 묶음 버전을 출력합니다. 아무것도 설치하지 않습니다.</>,
        command: `${SKILLS_INSTALL_WITH_OPTIONS_COMMAND} --list`,
    },
] as const

const INSTALLER_OPTIONS = [
    {
        flag: '-y, --yes',
        description: <>질문 없이 설치합니다. 기본값은 프로젝트 범위, 이 컴퓨터에서 찾은 도구(없으면 Claude Code), 모든 skill 입니다.</>,
    },
    {
        flag: '--scope <scope>',
        description: (
            <>
                <InlineCode>project</InlineCode>(기본) 또는 <InlineCode>user</InlineCode>
            </>
        ),
    },
    {
        flag: '--dir <path>',
        description: (
            <>
                <InlineCode>project</InlineCode> 범위의 프로젝트 폴더. 기본은 현재 폴더입니다.
            </>
        ),
    },
    {
        flag: '--tools <list>',
        description: (
            <>
                쉼표로 구분한 <InlineCode>claude</InlineCode> · <InlineCode>opencode</InlineCode> · <InlineCode>gemini</InlineCode>
            </>
        ),
    },
    {
        flag: '--skills <list>',
        description: (
            <>
                쉼표로 구분한 skill 이름. <InlineCode>--list</InlineCode> 로 확인합니다.
            </>
        ),
    },
    { flag: '--force', description: <>이 설치 스크립트가 만들지 않은 같은 이름의 skill 폴더도 교체합니다.</> },
    { flag: '--uninstall', description: <>이 설치 스크립트가 만든 skill 폴더만 지웁니다.</> },
    { flag: '--list', description: <>받을 수 있는 skill 과 묶음 버전을 출력합니다.</> },
    {
        flag: '--base-url <url>',
        description: (
            <>
                다른 주소에서 받습니다. 환경 변수 <InlineCode>SHARPENING_SKILLS_BASE_URL</InlineCode> 도 같습니다.
            </>
        ),
    },
    {
        flag: '--no-color',
        description: (
            <>
                색을 끕니다. 환경 변수 <InlineCode>NO_COLOR</InlineCode> 가 비어 있지 않은 값이면 이 옵션 없이도 끕니다.
            </>
        ),
    },
    { flag: '--version', description: <>묶음 버전을 출력합니다.</> },
    { flag: '-h, --help', description: <>도움말을 출력합니다.</> },
] as const

const INSTALL_LOCATIONS = [
    { tool: 'Claude Code', projectPath: '.claude/skills', userPath: '~/.claude/skills' },
    { tool: 'Gemini CLI', projectPath: '.agents/skills', userPath: '~/.agents/skills' },
    { tool: 'OpenCode 만 고른 경우', projectPath: '.opencode/skills', userPath: '~/.config/opencode/skills' },
] as const

const BUNDLE_FILE_LINKS = [
    { file: SKILLS_BUNDLE_FILE.INSTALL_SCRIPT, description: '설치 스크립트(POSIX sh)' },
    { file: SKILLS_BUNDLE_FILE.ZIP, description: 'skill 묶음' },
    { file: SKILLS_BUNDLE_FILE.CHECKSUM, description: 'zip 의 SHA-256' },
    { file: SKILLS_BUNDLE_FILE.MANIFEST, description: '버전 · 커밋 · SHA-256 · skill 목록' },
] as const

const BUNDLE_RELEASE_ENTRIES = [
    { term: '커밋', value: SKILLS_BUNDLE_RELEASE.commit },
    { term: 'zip SHA-256', value: SKILLS_BUNDLE_RELEASE.sha256 },
] as const

const HAS_BUNDLE_RELEASE = BUNDLE_RELEASE_ENTRIES.every((entry) => entry.value !== '')

type GuideSectionProps = {
    id: string
    title: string
    aside?: ReactNode
    className?: string
    children: ReactNode
}

const GuideSection: FC<GuideSectionProps> = ({ id, title, aside, className, children }) => (
    <section
        id={id}
        aria-labelledby={`${id}-heading`}
        className={cn(
            'flex min-w-0 flex-col bg-card [&_[data-slot=table-container]_[data-slot=virtual-scroll-viewport]:focus-visible]:-outline-offset-1 [&_pre:focus-visible]:-outline-offset-1',
            className,
        )}>
        <div className='flex h-9 shrink-0 items-center justify-between gap-3 border-b border-border px-4'>
            <h2 id={`${id}-heading`} className='flex min-w-0 items-center self-stretch text-xs font-semibold text-foreground'>
                <span className='truncate leading-normal'>{title}</span>
            </h2>
            {aside}
        </div>
        {children}
    </section>
)

export const SkillsGuide: FC = () => (
    <div className='flex flex-1 flex-col'>
        <section className='grid gap-px border-b border-border bg-border xl:grid-cols-12'>
            <div className='flex min-w-0 flex-col justify-between gap-4 bg-card p-4 sm:p-6 xl:col-span-7'>
                <div className='flex flex-col gap-2'>
                    <Typography variant='eyebrow'>AGENT SKILLS · CLAUDE CODE / OPENCODE / GEMINI CLI</Typography>
                    <Typography variant='h1'>AI 코딩 도구용 Sharpening skills</Typography>
                    <p className='max-w-3xl text-xs leading-relaxed text-muted-foreground'>
                        Sharpening 을 쓰는 다른 프로젝트에 설치하는 AI 코딩 도구용 skills 입니다. Claude Code · OpenCode · Gemini CLI 가 패키지를
                        설치하고 설정하며, 규칙대로 화면을 만들고, 화면 코드를 규칙에 대조해 점검하게 합니다. skill 마다 필요한 규칙 · 컴포넌트 · 패턴
                        · 어댑터 문서의 사본이 함께 들어 있어 Sharpening 저장소 없이도 동작합니다.
                    </p>
                    <p className='max-w-3xl text-2xs leading-relaxed text-muted-foreground'>
                        Sharpening 저장소 안에서 이 디자인 시스템 자체를 고칠 때 쓰는 저장소 skills(<InlineCode>.claude/skills</InlineCode>)와는
                        별개입니다.
                    </p>
                </div>
                <div className='flex flex-wrap items-center justify-between gap-2'>
                    <div className='flex flex-wrap items-center gap-2'>
                        <Badge variant='signal'>
                            <span className='tabular-nums'>{BUNDLED_SKILLS.length}</span> Skills
                        </Badge>
                        <Badge variant='outline'>
                            <span className='font-mono tabular-nums'>v{SKILLS_BUNDLE_VERSION}</span>
                        </Badge>
                        <Badge variant='outline'>Claude Code · OpenCode · Gemini CLI</Badge>
                    </div>
                    <div className='flex flex-wrap items-center gap-2'>
                        <Button asChild size='sm' variant='outline'>
                            <a href={SHARPENING_REPOSITORY_URL}>저장소</a>
                        </Button>
                        <Button asChild size='sm' variant='outline'>
                            <a href={SHARPENING_LICENSE_URL}>MIT 라이선스</a>
                        </Button>
                    </div>
                </div>
            </div>

            <GuideSection id='skills-install' title='설치' className='xl:col-span-5'>
                <p className={TEXT_ROW_CLASS}>
                    프로젝트 폴더에서 실행합니다. 터미널에 대화형 설치 화면이 열리고, 범위 · 도구 · skill 을 고른 뒤 바꿀 내용을 요약해 보여 주고
                    확인을 받습니다.
                </p>
                <CodeBlock
                    code={SKILLS_INSTALL_COMMAND}
                    language='bash'
                    hasLineNumbers={false}
                    isHighlighted={false}
                    className={FLUSH_CODE_BLOCK_CLASS}
                />
                <p className={TEXT_ROW_CLASS}>
                    같은 명령을 다시 실행하면 갱신합니다. 설치 스크립트는 자신이 만든 skill 폴더만 바꾸거나 지우고, 설치하기 전에 내려받은 묶음의
                    SHA-256 을 확인합니다.
                </p>
            </GuideSection>
        </section>

        <div className='grid flex-1 grid-cols-1 gap-px bg-border lg:grid-cols-2 3xl:grid-cols-3'>
            <GuideSection id='skills-included' title='포함된 skill' aside={<span className={COUNT_CLASS}>{BUNDLED_SKILLS.length}</span>}>
                <ul className='flex flex-col'>
                    {BUNDLED_SKILLS.map((skill) => (
                        <li key={skill.name} className={ROW_CLASS}>
                            <div className='flex flex-wrap items-center gap-x-2 gap-y-1'>
                                <h3 lang='en' className='text-sm font-semibold text-foreground'>
                                    {skill.title}
                                </h3>
                                <InlineCode>{skill.name}</InlineCode>
                            </div>
                            <p lang='en' className={NOTE_CLASS}>
                                {skill.summary}
                            </p>
                            <p className='text-2xs text-muted-foreground'>
                                함께 든 문서 사본 <span className='tabular-nums'>{skill.referenceCount}</span>개
                            </p>
                        </li>
                    ))}
                </ul>
            </GuideSection>

            <GuideSection id='skills-installer' title='설치 화면' aside={<span className={COUNT_CLASS}>{INSTALLER_STEPS.length} steps</span>}>
                <ol className='flex flex-col'>
                    {INSTALLER_STEPS.map((step, position) => (
                        <li key={step.title} className='flex gap-3 border-b border-border px-4 py-3'>
                            <span className='shrink-0 pt-px font-mono text-2xs leading-4 text-muted-foreground tabular-nums'>
                                {position + 1} / {INSTALLER_STEPS.length}
                            </span>
                            <div className='flex min-w-0 flex-col gap-1'>
                                <h3 className='text-xs font-semibold text-foreground'>{step.title}</h3>
                                <p className={NOTE_CLASS}>{step.description}</p>
                            </div>
                        </li>
                    ))}
                </ol>
                <div className={ROW_CLASS}>
                    <h3 className='text-xs font-semibold text-foreground'>키</h3>
                    <ul className='flex flex-wrap gap-x-4 gap-y-2'>
                        {INSTALLER_KEYS.map((entry) => (
                            <li key={entry.action} className='inline-flex items-center gap-1.5 text-xs leading-none text-muted-foreground'>
                                <span className='inline-flex items-center gap-1'>
                                    {entry.keys.map((key) => (
                                        <Kbd key={key}>{key}</Kbd>
                                    ))}
                                </span>
                                {entry.action}
                            </li>
                        ))}
                    </ul>
                </div>
                <div className={ROW_CLASS}>
                    <h3 className='text-xs font-semibold text-foreground'>설치한 뒤</h3>
                    <p className={NOTE_CLASS}>설치가 끝나면 도구마다 다음 할 일을 알려 줍니다.</p>
                    <dl className='flex flex-col gap-1.5'>
                        {NEXT_STEPS_BY_TOOL.map((entry) => (
                            <div key={entry.tool} className='flex flex-col gap-0.5 sm:flex-row sm:gap-3'>
                                <dt className='shrink-0 text-xs font-medium text-foreground sm:w-24'>{entry.tool}</dt>
                                <dd className={NOTE_CLASS}>{entry.action}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </GuideSection>

            <GuideSection id='skills-options' title='메뉴 없이 설치' aside={<span className={COUNT_CLASS}>{INSTALLER_OPTIONS.length} options</span>}>
                {NON_INTERACTIVE_EXAMPLES.map((example) => (
                    <Fragment key={example.id}>
                        <p className={TEXT_ROW_CLASS}>{example.description}</p>
                        <CodeBlock
                            code={example.command}
                            language='bash'
                            hasLineNumbers={false}
                            isHighlighted={false}
                            className={FLUSH_CODE_BLOCK_CLASS}
                        />
                    </Fragment>
                ))}
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className='px-4'>옵션</TableHead>
                            <TableHead className='w-full px-4'>설명</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {INSTALLER_OPTIONS.map((option) => (
                            <TableRow key={option.flag}>
                                <TableCell className='px-4 align-top font-mono text-2xs'>{option.flag}</TableCell>
                                <TableCell className={cn('min-w-48 px-4 align-top whitespace-normal', NOTE_CLASS)}>{option.description}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </GuideSection>

            <GuideSection id='skills-locations' title='설치 위치'>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className='px-4'>도구</TableHead>
                            <TableHead className='px-4'>프로젝트 범위</TableHead>
                            <TableHead className='px-4'>사용자 범위</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {INSTALL_LOCATIONS.map((location) => (
                            <TableRow key={location.tool}>
                                <TableCell className='px-4 font-medium'>{location.tool}</TableCell>
                                <TableCell className='px-4'>
                                    <InlineCode>{location.projectPath}</InlineCode>
                                </TableCell>
                                <TableCell className='px-4'>
                                    <InlineCode>{location.userPath}</InlineCode>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                <div className={cn(ROW_CLASS, 'border-t')}>
                    <p className={NOTE_CLASS}>
                        프로젝트 범위는 <InlineCode>--dir</InlineCode> 로 준 폴더(기본은 현재 폴더) 아래에, 사용자 범위는 홈 폴더 아래에 설치합니다.
                    </p>
                    <p className={NOTE_CLASS}>
                        OpenCode 는 Claude Code 와 Gemini CLI 의 폴더를 함께 읽으므로, 둘 가운데 하나와 같이 고르면 OpenCode 용 폴더를 따로 만들지
                        않습니다.
                    </p>
                    <p className={NOTE_CLASS}>
                        <InlineCode>OPENCODE_DISABLE_PROJECT_CONFIG</InlineCode> 가 켜져 있으면 OpenCode 가 프로젝트 skill 을 읽지 않고, Gemini CLI 는
                        폴더 신뢰 기능을 켜면 신뢰한 폴더에서만 프로젝트 skill 을 읽습니다. 설치 화면이 두 경우를 알려 줍니다.
                    </p>
                </div>
            </GuideSection>

            <GuideSection id='skills-update' title='갱신 · 제거'>
                <div className={ROW_CLASS}>
                    <h3 className='text-xs font-semibold text-foreground'>갱신</h3>
                    <p className={NOTE_CLASS}>
                        설치 명령을 다시 실행합니다. 검토 화면에 같은 버전이면 <InlineCode>reinstall</InlineCode>, 다른 버전이면{' '}
                        <InlineCode>update 0.1.0 -&gt; 0.2.0</InlineCode> 처럼 나옵니다.
                    </p>
                    <p className={NOTE_CLASS}>
                        설치한 skill 폴더마다 표시 파일 <InlineCode>.sharpening-skills</InlineCode> 를 두고, 이 파일이 있는 폴더만 덮어쓰거나
                        지웁니다. 같은 이름으로 직접 만든 폴더는 건너뛰고(<InlineCode>skip</InlineCode>) <InlineCode>--force</InlineCode> 를 줄 때만
                        교체합니다.
                    </p>
                </div>
                <div className={ROW_CLASS}>
                    <h3 className='text-xs font-semibold text-foreground'>제거</h3>
                    <p className={NOTE_CLASS}>
                        설치 스크립트가 만든 skill 폴더만 지웁니다. 대화형이면 지우기 전에 확인하고, <InlineCode>--skills</InlineCode> 로 일부만 지울
                        수 있습니다.
                    </p>
                </div>
                <CodeBlock
                    code={`${SKILLS_INSTALL_WITH_OPTIONS_COMMAND} --uninstall`}
                    language='bash'
                    hasLineNumbers={false}
                    isHighlighted={false}
                    className={FLUSH_CODE_BLOCK_CLASS}
                />
            </GuideSection>

            <GuideSection
                id='skills-files'
                title='무결성 확인 · 직접 받기'
                aside={<span className='font-mono text-2xs text-muted-foreground tabular-nums'>v{SKILLS_BUNDLE_VERSION}</span>}>
                <div className={ROW_CLASS}>
                    <p className={NOTE_CLASS}>
                        묶음 버전 <span className='font-mono tabular-nums'>{SKILLS_BUNDLE_VERSION}</span> 의 파일입니다. 커밋과 zip 의 SHA-256 ·
                        바이트 수는 <InlineCode>{SKILLS_BUNDLE_FILE.MANIFEST.name}</InlineCode> 에 있습니다.
                    </p>
                    {HAS_BUNDLE_RELEASE ? (
                        <dl className='flex flex-col gap-1.5'>
                            {BUNDLE_RELEASE_ENTRIES.map((entry) => (
                                <div key={entry.term} className='flex min-w-0 flex-col gap-0.5 sm:flex-row sm:gap-3'>
                                    <dt className='shrink-0 text-xs font-medium text-foreground sm:w-24'>{entry.term}</dt>
                                    <dd className='min-w-0 font-mono text-2xs leading-relaxed wrap-anywhere text-muted-foreground tabular-nums'>
                                        {entry.value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    ) : null}
                    <ul className='flex flex-col gap-2'>
                        {BUNDLE_FILE_LINKS.map((link) => (
                            <li key={link.file.name} className='flex flex-wrap items-center gap-x-3 gap-y-1'>
                                <Button asChild size='sm' variant='outline'>
                                    <a href={link.file.url}>{link.file.name}</a>
                                </Button>
                                <span className={NOTE_CLASS}>{link.description}</span>
                            </li>
                        ))}
                    </ul>
                </div>
                <p className={TEXT_ROW_CLASS}>
                    내려받은 zip 을 직접 확인하려면 같은 폴더에서 아래를 실행합니다. <InlineCode>sha256sum</InlineCode> 이 없으면{' '}
                    <InlineCode>shasum -a 256 -c</InlineCode> 를 씁니다. 설치 스크립트도 설치 전에 같은 값으로 확인합니다. SHA-256 은 같은 사이트에서
                    받으므로 깨지거나 서로 맞지 않는 내려받기를 잡는 용도이고 서명이 아닙니다.
                </p>
                <CodeBlock
                    code={SKILLS_CHECKSUM_COMMAND}
                    language='bash'
                    hasLineNumbers={false}
                    isHighlighted={false}
                    className={FLUSH_CODE_BLOCK_CLASS}
                />
                <p className={TEXT_ROW_CLASS}>설치 스크립트를 먼저 읽어 보려면 내려받아 확인한 뒤 실행합니다.</p>
                <CodeBlock
                    code={SKILLS_DOWNLOAD_FIRST_COMMAND}
                    language='bash'
                    hasLineNumbers={false}
                    isHighlighted={false}
                    className={FLUSH_CODE_BLOCK_CLASS}
                />
            </GuideSection>
        </div>
        <GoToTopRail />
    </div>
)
