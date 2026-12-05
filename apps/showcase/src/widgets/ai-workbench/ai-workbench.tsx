import type { FC } from 'react'
import { INITIAL_ATTACHMENTS, INITIAL_TRACE_SPANS, SAMPLE_INVARIANT_CODE } from '@entities/workbench/workbench.constant'
import { AgentSessionPanel } from '@features/ai-workbench/agent-session-panel.client'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@shared/ui/accordion'
import { Badge } from '@shared/ui/badge'
import { CodeBlock } from '@shared/ui/code-block'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@shared/ui/hover-card'
import { Marker } from '@shared/ui/marker'
import { Message } from '@shared/ui/message'

export const AiWorkbench: FC = () => (
    <AgentSessionPanel
        initialSpans={INITIAL_TRACE_SPANS}
        initialAttachments={INITIAL_ATTACHMENTS}
        headerTitleSlot={
            <div className='flex min-w-0 items-center gap-2'>
                <h1 className='truncate text-sm font-semibold text-foreground'>AI Agent 워크벤치 & Trace 디버거</h1>
                <Marker tone='signal' label='TRACE-8841' className='hidden shrink-0 whitespace-nowrap sm:inline-flex' />
            </div>
        }
        initialMessagesSlot={
            <>
                <Message author='System' timestamp='02:01:04' roleVariant='system'>
                    Sharpening 불변식 로드 완료 · maxWeight=600 · structureRadius=0px · controlRadius=2px
                </Message>
                <Message author='Operator' timestamp='02:01:12' roleVariant='user'>
                    PaaS 콘솔용 2단 AppShell과 헤어라인 격자를 생성하고, 금지 클래스 및 RSC 경계 위반 여부를 스팬으로 추적해 줘.
                </Message>
                <Message
                    author='Sharpening Agent'
                    timestamp='02:01:15'
                    roleVariant='assistant'
                    footer={
                        <>
                            <Badge variant='success'>0 violations</Badge>
                            <HoverCard>
                                <HoverCardTrigger asChild>
                                    <button type='button' className='text-2xs text-muted-foreground underline underline-offset-4'>
                                        모델 정보
                                    </button>
                                </HoverCardTrigger>
                                <HoverCardContent className='p-3'>
                                    <p className='text-xs font-semibold'>sharpening-driver-v1</p>
                                    <p className='mt-1 text-2xs text-muted-foreground'>토큰 스키마 v0.1.0 · 66종 레지스트리 참조</p>
                                </HoverCardContent>
                            </HoverCard>
                        </>
                    }>
                    <div className='flex flex-col gap-2'>
                        <p>서버 컴포넌트 골격과 최소 클라이언트 리프 분리 계약을 적용해 코드 블록을 생성했습니다.</p>
                        <CodeBlock code={SAMPLE_INVARIANT_CODE} language='ts' filename='sharpening-rule.ts' />
                    </div>
                </Message>
            </>
        }
        inspectorAccordionSlot={
            <div className='p-3'>
                <h2 className='sp-micro-label mb-2'>인스펙터 상세</h2>
                <Accordion type='single' collapsible defaultValue='rsc'>
                    <AccordionItem value='rsc'>
                        <AccordionTrigger>Server / Client 직렬화 경계</AccordionTrigger>
                        <AccordionContent>
                            초기 대화와 CodeBlock 마크업은 서버에서 생성되어 슬롯으로 주입되고, 프롬프트 실행과 리사이즈만 클라이언트에서 동작합니다.
                        </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value='direction'>
                        <AccordionTrigger>양방향(LTR/RTL) 및 단축키</AccordionTrigger>
                        <AccordionContent>상단 ButtonGroup 또는 Ctrl+K 명령 팔레트에서 LTR과 RTL을 즉시 전환할 수 있습니다.</AccordionContent>
                    </AccordionItem>
                </Accordion>
            </div>
        }
    />
)
