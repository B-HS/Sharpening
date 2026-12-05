'use client'

import { useState, type ChangeEvent, type FC, type FormEvent, type ReactNode } from 'react'
import { ChevronDown, CornerDownLeft, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import type { LayoutDirection, SessionLogEntry, VerificationStrategy, WorkbenchAttachment } from '@entities/workbench/workbench.type'
import { WorkbenchToolbar } from '@features/ai-workbench/workbench-toolbar.client'
import { Attachment } from '@shared/ui/attachment'
import { Bubble } from '@shared/ui/bubble'
import { Button } from '@shared/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@shared/ui/collapsible'
import { DirectionProvider } from '@shared/ui/direction'
import { GoToTopRail } from '@shared/ui/go-to-top'
import { Input } from '@shared/ui/input'
import { InputGroup, InputGroupAddon } from '@shared/ui/input-group'
import { Message } from '@shared/ui/message'
import { MessageScroller } from '@shared/ui/message-scroller'
import { Questionnaire } from '@shared/ui/questionnaire'
import { ResizableSplit } from '@shared/ui/resizable'
import { Textarea } from '@shared/ui/textarea'
import { Trace, type TraceSpan } from '@shared/ui/trace'

type AgentSessionPanelProps = {
    headerTitleSlot: ReactNode
    initialMessagesSlot: ReactNode
    inspectorAccordionSlot: ReactNode
    initialSpans: readonly TraceSpan[]
    initialAttachments: readonly WorkbenchAttachment[]
}

export const AgentSessionPanel: FC<AgentSessionPanelProps> = ({
    headerTitleSlot,
    initialMessagesSlot,
    inspectorAccordionSlot,
    initialSpans,
    initialAttachments,
}) => {
    const [direction, setDirection] = useState<LayoutDirection>('ltr')
    const [prompt, setPrompt] = useState('')
    const [constraintsNote, setConstraintsNote] = useState('')
    const [strategy, setStrategy] = useState<VerificationStrategy>('strict')
    const [attachments, setAttachments] = useState<readonly WorkbenchAttachment[]>(initialAttachments)
    const [appendedMessages, setAppendedMessages] = useState<readonly SessionLogEntry[]>([])
    const [spans, setSpans] = useState<readonly TraceSpan[]>(initialSpans)
    const [isTraceOpen, setIsTraceOpen] = useState(true)

    const totalDurationMs = spans.reduce((maxEnd, span) => Math.max(maxEnd, span.startMs + span.durationMs), 0)

    const handleRunPrompt = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const trimmedPrompt = prompt.trim()

        if (!trimmedPrompt) {
            toast.warning('실행할 프롬프트 지시를 입력하세요.')
            return
        }

        const runIndex = appendedMessages.length / 2 + 1
        const startOffset = totalDurationMs
        const addedDuration = strategy === 'strict' ? 85 : 45
        const detailSuffix = constraintsNote.trim() ? ` (제약: ${constraintsNote.trim()})` : ''

        const userMessage: SessionLogEntry = {
            id: `msg-u-${runIndex}`,
            author: 'Operator',
            timestamp: `02:02:${String(10 + runIndex).padStart(2, '0')}`,
            roleVariant: 'user',
            body: `${trimmedPrompt}${detailSuffix}`,
        }

        const assistantMessage: SessionLogEntry = {
            id: `msg-a-${runIndex}`,
            author: 'Sharpening Agent',
            timestamp: `02:02:${String(11 + runIndex).padStart(2, '0')}`,
            roleVariant: 'assistant',
            body:
                strategy === 'strict'
                    ? `Strict Gate 모드로 검증 및 반영을 마쳤습니다. 첨부 컨텍스트 ${attachments.length}개 기준 반경·굵기·RSC 경계 위반 0건입니다.`
                    : `Audit Only 모드로 분석 리포트를 생성했습니다. 첨부 컨텍스트 ${attachments.length}개를 참조했습니다.`,
        }

        const nextSpan: TraceSpan = {
            id: `sp-live-${runIndex}`,
            name: strategy === 'strict' ? `agent.exec.strict_${runIndex}` : `agent.exec.audit_${runIndex}`,
            service: 'runner',
            startMs: startOffset,
            durationMs: addedDuration,
            status: 'ok',
            depth: 1,
        }

        setAppendedMessages((prev) => [...prev, userMessage, assistantMessage])
        setSpans((prev) => [...prev, nextSpan])
        setPrompt('')
        setConstraintsNote('')
        toast.success('프롬프트 실행과 Trace 스팬 기록을 완료했습니다.')
    }

    return (
        <DirectionProvider dir={direction}>
            <div className='flex min-h-0 flex-1 flex-col lg:h-[calc(100dvh-var(--sp-dim-header-height))] lg:overflow-hidden'>
                <div className='flex h-sub-bar shrink-0 items-stretch justify-between gap-2 border-b border-border bg-background ps-3.5 pe-0'>
                    <div className='flex min-w-0 items-center'>{headerTitleSlot}</div>
                    <WorkbenchToolbar direction={direction} onDirectionChange={setDirection} onClearAttachments={() => setAttachments([])} />
                </div>

                <ResizableSplit
                    defaultRatio={58}
                    className='min-h-0 flex-1'
                    left={
                        <div className='flex h-full min-h-[520px] flex-col border-b border-border bg-background lg:min-h-0 lg:border-b-0'>
                            <MessageScroller>
                                {initialMessagesSlot}

                                {appendedMessages.map((entry) => (
                                    <Message key={entry.id} author={entry.author} timestamp={entry.timestamp} roleVariant={entry.roleVariant}>
                                        <p>{entry.body}</p>
                                    </Message>
                                ))}

                                <Bubble roleVariant='assistant'>
                                    <Questionnaire
                                        question='다음 단계 검증 강도를 선택하세요'
                                        value={strategy}
                                        onChange={(next) => setStrategy(next as VerificationStrategy)}
                                        options={[
                                            { value: 'strict', label: 'Strict Gate (0px/2px · 600 상한 · RSC 강제)', hint: '권장' },
                                            { value: 'warn', label: 'Audit Only (경고 리포트 전용)', hint: '비차단' },
                                        ]}
                                        className='border-0 p-0'
                                    />
                                </Bubble>
                            </MessageScroller>

                            <form onSubmit={handleRunPrompt} className='flex flex-col gap-2 border-t border-border bg-card p-3'>
                                {attachments.length > 0 && (
                                    <div className='flex flex-wrap items-center gap-1.5 pointer-coarse:gap-y-4'>
                                        {attachments.map((file) => (
                                            <Attachment
                                                key={file.id}
                                                name={file.name}
                                                sizeLabel={file.sizeLabel}
                                                mime={file.mime}
                                                onRemove={() => setAttachments((prev) => prev.filter((item) => item.id !== file.id))}
                                            />
                                        ))}
                                    </div>
                                )}
                                <div className='flex items-stretch gap-1.5'>
                                    <InputGroup className='flex-1'>
                                        <InputGroupAddon>
                                            <Sparkles className='size-3 text-signal' />
                                            <span>PROMPT</span>
                                        </InputGroupAddon>
                                        <Input
                                            aria-label='에이전트 실행 프롬프트'
                                            value={prompt}
                                            onChange={(event: ChangeEvent<HTMLInputElement>) => setPrompt(event.target.value)}
                                            placeholder='예: /examples/workspace-settings 폼에 Zod 검증 추가'
                                        />
                                    </InputGroup>
                                    <Button type='submit' variant='signal' size='default'>
                                        <span>실행</span>
                                        <CornerDownLeft className='size-3.5' />
                                    </Button>
                                </div>
                                <Textarea
                                    aria-label='추가 제약 조건'
                                    rows={2}
                                    value={constraintsNote}
                                    onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setConstraintsNote(event.target.value)}
                                    placeholder='추가 제약 조건 또는 스키마 규칙 입력 (선택)...'
                                    className='min-h-14 w-full'
                                />
                            </form>
                        </div>
                    }
                    right={
                        <div className='flex h-full flex-col overflow-y-auto bg-card'>
                            <Collapsible open={isTraceOpen} onOpenChange={setIsTraceOpen} className='border-b border-border'>
                                <CollapsibleTrigger asChild>
                                    <button
                                        type='button'
                                        className='flex h-9 w-full items-center justify-between px-3 text-xs font-semibold text-foreground hover:bg-muted/40'>
                                        <span className='tabular-nums'>
                                            실행 Trace 워터폴 ({spans.length} spans · {totalDurationMs}ms)
                                        </span>
                                        <ChevronDown className='size-3.5 text-muted-foreground' />
                                    </button>
                                </CollapsibleTrigger>
                                <CollapsibleContent>
                                    <Trace spans={spans} totalDurationMs={totalDurationMs} className='border-x-0 border-b-0' />
                                </CollapsibleContent>
                            </Collapsible>
                            {inspectorAccordionSlot}
                        </div>
                    }
                />
                <GoToTopRail className='lg:hidden' />
            </div>
        </DirectionProvider>
    )
}
