import type { FC } from 'react'
import { CodeBlock } from '@shared/ui/code-block'

const DEPLOY_ACTION_CODE = `import { deploy } from './deploy'

export const redeploy = async (projectId: string) => {
    const result = await deploy({ projectId, region: 'icn1' })

    return result.status === 'ready'
}`

const INSTALL_COMMAND_CODE = `bun add @sharpening/shadcn
bun run build`

const LONG_LINE_CODE = `export const ALLOWED_REGIONS = ['icn1', 'hnd1', 'sin1', 'iad1', 'sfo1', 'fra1', 'cdg1', 'syd1', 'bom1', 'gru1'] as const`

const PLAIN_LOG_CODE = `[12:04:31] 빌드 시작
[12:04:58] 번들 생성 완료 (1.8MB)
[12:05:02] 배포 대기열 등록`

export const CodeBlockDemo: FC = () => (
    <div className='flex max-w-3xl flex-col gap-5'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>파일 이름 · 구문 강조 · 줄 번호</p>
            <CodeBlock code={DEPLOY_ACTION_CODE} language='ts' filename='redeploy.ts' />
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>줄 번호 없음 · 셸 명령</p>
            <CodeBlock code={INSTALL_COMMAND_CODE} language='bash' hasLineNumbers={false} />
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>긴 줄은 안쪽 가로 스크롤</p>
            <CodeBlock code={LONG_LINE_CODE} language='ts' filename='regions.ts' />
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>강조 끔 · children으로 직접 구성</p>
            <div className='grid min-w-0 gap-3 lg:grid-cols-2'>
                <CodeBlock code={PLAIN_LOG_CODE} language='log' isHighlighted={false} className='min-w-0' />
                <CodeBlock language='diff' filename='deploy.config.ts' className='min-w-0'>
                    <span className='text-destructive'>{"- region: 'iad1'"}</span>
                    {'\n'}
                    <span className='text-success'>{"+ region: 'icn1'"}</span>
                </CodeBlock>
            </div>
        </section>
    </div>
)
