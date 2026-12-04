import type { FC } from 'react'
import { cn } from '@shared/lib/cn'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@shared/ui/accordion'

const DEPLOYMENT_FAQ = [
    {
        value: 'rollback',
        question: '배포를 이전 버전으로 되돌리려면 어떻게 하나요?',
        answer: '배포 목록에서 되돌릴 배포를 고르고 승격을 실행하면 production 트래픽이 그 배포로 전환됩니다. 빌드를 다시 하지 않습니다.',
    },
    {
        value: 'preview',
        question: 'preview 환경은 언제 만들어지나요?',
        answer: '브랜치에 커밋을 푸시할 때마다 만들어지고, 풀 리퀘스트가 닫히면 7일 뒤 자동으로 정리됩니다.',
    },
    {
        value: 'env',
        question: '환경 변수를 바꾸면 바로 반영되나요?',
        answer: '이미 실행 중인 배포에는 반영되지 않습니다. 변경 후 새 배포를 만들어야 값이 적용됩니다.',
    },
] as const

const RELEASE_CHECKS = [
    { value: 'build', title: '빌드 검사', items: ['타입 검사 통과', '단위 테스트 통과', '번들 크기 기준 이내'], isDisabled: false },
    { value: 'review', title: '코드 리뷰', items: ['보안 담당 승인', '디자인 시스템 담당 승인'], isDisabled: false },
    { value: 'blockers', title: '차단 이슈', items: [], isDisabled: false },
    { value: 'security', title: '보안 스캔 · 소유자 전용', items: ['의존성 취약점 검사 통과'], isDisabled: true },
] as const

export const AccordionDemo: FC = () => (
    <div className='grid gap-4 lg:grid-cols-2'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>single · collapsible · 기본 펼침</p>
            <Accordion type='single' collapsible defaultValue='rollback' className='border border-border bg-card'>
                {DEPLOYMENT_FAQ.map((faq) => (
                    <AccordionItem key={faq.value} value={faq.value}>
                        <AccordionTrigger className='gap-3 px-3'>{faq.question}</AccordionTrigger>
                        <AccordionContent className='px-3'>{faq.answer}</AccordionContent>
                    </AccordionItem>
                ))}
            </Accordion>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>multiple · 개수 표시 · 빈 항목 · disabled</p>
            <Accordion type='multiple' defaultValue={['build', 'review']} className='border border-border bg-card'>
                {RELEASE_CHECKS.map((check) => (
                    <AccordionItem key={check.value} value={check.value} disabled={check.isDisabled}>
                        <AccordionTrigger className='gap-3 px-3'>
                            <span className='flex min-w-0 items-center gap-2'>
                                <span className='truncate'>{check.title}</span>
                                <span className={cn('tabular-nums', check.items.length === 0 ? 'text-muted-foreground' : 'text-foreground')}>
                                    {check.items.length}
                                </span>
                            </span>
                        </AccordionTrigger>
                        <AccordionContent className='px-3'>
                            {check.items.length === 0 ? (
                                <p>릴리스를 막는 이슈가 없습니다.</p>
                            ) : (
                                <ul className='flex list-inside list-disc flex-col gap-1'>
                                    {check.items.map((item) => (
                                        <li key={item}>{item}</li>
                                    ))}
                                </ul>
                            )}
                        </AccordionContent>
                    </AccordionItem>
                ))}
            </Accordion>
        </section>
    </div>
)
