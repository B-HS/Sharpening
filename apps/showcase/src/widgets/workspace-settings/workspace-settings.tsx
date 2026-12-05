import { ShieldCheck } from 'lucide-react'
import type { FC } from 'react'
import { AUDIT_LOG_ENTRIES, INITIAL_WORKSPACE_MEMBERS } from '@entities/workspace/workspace.constant'
import { WorkspaceAuditDrawer } from '@features/workspace-settings/workspace-audit-drawer.client'
import { WorkspaceGeneralForm } from '@features/workspace-settings/workspace-general-form.client'
import { WorkspaceMembersCard } from '@features/workspace-settings/workspace-members-card.client'
import { WorkspaceSecurityForm } from '@features/workspace-settings/workspace-security-form.client'
import { Alert, AlertDescription, AlertTitle } from '@shared/ui/alert'
import { Badge } from '@shared/ui/badge'
import { GoToTopRail } from '@shared/ui/go-to-top'
import { Item } from '@shared/ui/item'

export const WorkspaceSettings: FC = () => (
    <div className='flex flex-1 flex-col'>
        <div className='grid flex-1 grid-cols-1 gap-px bg-border lg:grid-cols-2 2xl:grid-cols-3'>
            <section className='flex flex-col justify-between bg-card p-0'>
                <div>
                    <div className='flex h-10 items-center justify-between gap-2 border-b border-border px-4'>
                        <div className='flex items-center gap-2'>
                            <span className='font-mono text-2xs text-muted-foreground tabular-nums'>01</span>
                            <h1 className='text-xs font-semibold text-foreground'>기본 정보 및 청구 상한</h1>
                        </div>
                        <Badge variant='outline'>Zod Schema</Badge>
                    </div>
                    <div className='p-4 sm:p-5'>
                        <p className='mb-4 text-xs leading-relaxed text-muted-foreground'>
                            react-hook-form과 Zod 스키마로 워크스페이스 식별자, 결제 통화, 월간 예산 한도를 실시간 검증합니다.
                        </p>
                        <WorkspaceGeneralForm />
                    </div>
                </div>

                <dl className='grid grid-cols-3 gap-px border-t border-border bg-border'>
                    <div className='bg-muted/20 p-3'>
                        <dt className='sp-eyebrow'>PLAN TIER</dt>
                        <dd className='mt-1 font-mono text-xs font-semibold text-foreground'>PRO</dd>
                    </div>
                    <div className='bg-muted/20 p-3'>
                        <dt className='sp-eyebrow'>CYCLE</dt>
                        <dd className='mt-1 font-mono text-xs font-semibold text-foreground tabular-nums'>30d</dd>
                    </div>
                    <div className='bg-muted/20 p-3'>
                        <dt className='sp-eyebrow'>PRIMARY REGION</dt>
                        <dd className='mt-1 font-mono text-xs font-semibold text-foreground'>ICN-01</dd>
                    </div>
                </dl>
            </section>

            <section className='flex flex-col justify-between bg-card p-0'>
                <div>
                    <div className='flex h-10 items-center justify-between gap-2 border-b border-border px-4'>
                        <div className='flex items-center gap-2'>
                            <span className='font-mono text-2xs text-muted-foreground tabular-nums'>02</span>
                            <h2 className='text-xs font-semibold text-foreground'>보안 · 2단계 인증 & 감사 정책</h2>
                        </div>
                        <Badge variant='signal'>TOTP 6-Digit</Badge>
                    </div>
                    <div className='px-4 pt-4 pb-3 sm:px-5'>
                        <p className='text-xs leading-relaxed text-muted-foreground'>
                            6자리 TOTP 인증 코드 검증과 쓰기 작업 실시간 감사 알림 정책을 관리합니다.
                        </p>
                    </div>
                    <WorkspaceSecurityForm />
                </div>

                <div className='border-t border-border bg-muted/20 p-4'>
                    <Alert variant='info'>
                        <AlertTitle>
                            <ShieldCheck className='size-3.5' />
                            <span>하드웨어 키 및 세션 만료 정책</span>
                        </AlertTitle>
                        <AlertDescription>관리자 역할(OWNER · DEPLOY)은 12시간 주기로 TOTP 재검증이 요구됩니다.</AlertDescription>
                    </Alert>
                </div>
            </section>

            <section className='flex flex-col justify-between bg-card p-0 lg:col-span-2 2xl:col-span-1'>
                <div>
                    <div className='flex h-10 items-stretch justify-between gap-2 border-b border-border pe-0 ps-4'>
                        <div className='flex items-center gap-2'>
                            <span className='font-mono text-2xs text-muted-foreground tabular-nums'>03</span>
                            <h2 className='text-xs font-semibold text-foreground'>구성원 권한 및 감사 로그</h2>
                        </div>
                        <WorkspaceAuditDrawer>
                            <div className='border border-border'>
                                {AUDIT_LOG_ENTRIES.map((entry) => (
                                    <Item
                                        key={entry.id}
                                        title={entry.title}
                                        description={entry.description}
                                        trailing={<Badge variant={entry.status === 'ACTIVE' ? 'default' : 'success'}>{entry.status}</Badge>}
                                    />
                                ))}
                            </div>
                        </WorkspaceAuditDrawer>
                    </div>

                    <div className='p-4 sm:p-5'>
                        <WorkspaceMembersCard initialMembers={INITIAL_WORKSPACE_MEMBERS} />
                    </div>
                </div>

                <div className='border-t border-border'>
                    <div className='flex h-8 items-center justify-between border-b border-border bg-muted/25 px-4'>
                        <span className='sp-eyebrow'>RECENT SECURITY EVENTS</span>
                        <span className='font-mono text-3xs text-muted-foreground tabular-nums'>{AUDIT_LOG_ENTRIES.length} EVENTS</span>
                    </div>
                    <div>
                        {AUDIT_LOG_ENTRIES.map((entry) => (
                            <Item
                                key={entry.id}
                                title={entry.title}
                                description={entry.description}
                                trailing={<Badge variant={entry.status === 'ACTIVE' ? 'default' : 'success'}>{entry.status}</Badge>}
                            />
                        ))}
                    </div>
                </div>
            </section>
        </div>
        <GoToTopRail />
    </div>
)
