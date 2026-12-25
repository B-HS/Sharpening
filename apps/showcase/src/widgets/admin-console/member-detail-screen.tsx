import Link from 'next/link'
import type { FC, ReactNode } from 'react'
import { ADMIN_ACCOUNT_STATUS_LABEL, ADMIN_ACCOUNT_STATUS_TONE, ADMIN_ROUTE } from '@entities/admin-console/admin-console.constant'
import { ADMIN_HEAD_BAR_CLASS, ADMIN_ROW_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import type { AdminMemberDetail } from '@entities/admin-console/admin-console.type'
import { MemberDetailChanges } from '@features/admin-console/member-detail-changes.client'
import { MemberDetailDeleteDialog } from '@features/admin-console/member-detail-delete-dialog.client'
import { MemberDetailHeaderActions } from '@features/admin-console/member-detail-header-actions.client'
import { MemberDetailIdentity } from '@features/admin-console/member-detail-identity.client'
import { MemberDetailLeaveGuard } from '@features/admin-console/member-detail-leave-guard.client'
import { MemberDetailListSection } from '@features/admin-console/member-detail-list-section'
import { MemberDetailOverview } from '@features/admin-console/member-detail-overview.client'
import { MemberDetailPermissionForm } from '@features/admin-console/member-detail-permission-form.client'
import { MemberDetailProvider } from '@features/admin-console/member-detail-provider.client'
import { MemberDetailRecent } from '@features/admin-console/member-detail-recent.client'
import { MemberDetailRequests } from '@features/admin-console/member-detail-requests.client'
import { MemberDetailSaveActions } from '@features/admin-console/member-detail-save-actions.client'
import { MemberDetailSaveStatus } from '@features/admin-console/member-detail-save-status.client'
import { MemberDetailSessions } from '@features/admin-console/member-detail-sessions.client'
import { MemberDetailStorageFact } from '@features/admin-console/member-detail-storage-fact.client'
import { MemberDetailSuspendDialog } from '@features/admin-console/member-detail-suspend-dialog.client'
import { MemberDetailTabs } from '@features/admin-console/member-detail-tabs.client'
import { MemberDetailTitle } from '@features/admin-console/member-detail-title.client'
import { MemberDetailView } from '@features/admin-console/member-detail-view.client'
import { cn } from '@shared/lib/cn'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from '@shared/ui/breadcrumb'
import { Empty } from '@shared/ui/empty'
import { Marker } from '@shared/ui/marker'
import { AdminBottomBar } from '@widgets/admin-console/admin-bottom-bar'
import { AdminPane } from '@widgets/admin-console/admin-pane'

const EMPTY_VALUE = '없음'

const getFacts = (member: AdminMemberDetail) => [
    { label: '가입일', value: member.joinedOn, className: 'font-mono text-foreground' },
    {
        label: '마지막 접속',
        value: member.lastSeenAt ?? EMPTY_VALUE,
        className: member.lastSeenAt === null ? 'text-muted-foreground' : 'font-mono text-foreground',
    },
    {
        label: '이번 달 요청',
        value: member.monthlyRequests.toLocaleString('ko-KR'),
        className: cn('font-mono', member.monthlyRequests === 0 ? 'text-muted-foreground' : 'text-foreground'),
    },
]

const renderPropertyText = (text: string, className?: string) => <span className={cn('min-w-0 truncate', className, 'leading-4')}>{text}</span>

const getProperties = (member: AdminMemberDetail): readonly { label: string; value: ReactNode }[] => [
    { label: '회원 ID', value: renderPropertyText(member.id, 'font-mono text-2xs') },
    { label: '가입 경로', value: renderPropertyText(member.signupChannelLabel) },
    {
        label: '이메일 인증',
        value: <Marker tone={member.isEmailVerified ? 'success' : 'warning'} label={member.isEmailVerified ? '완료' : '미완료'} />,
    },
    {
        label: '2단계 인증',
        value: <Marker tone={member.isTwoFactorEnabled ? 'success' : 'neutral'} label={member.isTwoFactorEnabled ? '사용' : '사용 안 함'} />,
    },
    {
        label: '마지막 IP',
        value:
            member.lastIp === null
                ? renderPropertyText(EMPTY_VALUE, 'text-muted-foreground')
                : renderPropertyText(member.lastIp, 'font-mono text-2xs'),
    },
    { label: '언어', value: renderPropertyText(member.localeLabel) },
    { label: '시간대', value: renderPropertyText(member.timeZoneLabel) },
]

type MemberDetailScreenProps = {
    member: AdminMemberDetail
}

export const MemberDetailScreen: FC<MemberDetailScreenProps> = ({ member }) => {
    const connectedAccountCount = member.accounts.filter(({ status }) => status === 'connected').length

    return (
        <MemberDetailProvider initialMember={member}>
            <MemberDetailLeaveGuard />
            <AdminPane
                label='회원 상세'
                back={{ href: ADMIN_ROUTE.members, label: '회원 목록으로' }}
                title={
                    <Breadcrumb className='min-w-0'>
                        <BreadcrumbList className='min-w-0 flex-nowrap whitespace-nowrap'>
                            <BreadcrumbItem>
                                <BreadcrumbLink asChild>
                                    <Link href={ADMIN_ROUTE.members}>회원</Link>
                                </BreadcrumbLink>
                            </BreadcrumbItem>
                            <BreadcrumbSeparator />
                            <BreadcrumbItem className='min-w-0'>
                                <MemberDetailTitle />
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb>
                }
                actions={<MemberDetailHeaderActions />}
                bottomBar={<AdminBottomBar status={<MemberDetailSaveStatus />} actions={<MemberDetailSaveActions />} />}>
                <MemberDetailView>
                    <MemberDetailIdentity />
                    <div className='border-b border-border'>
                        <dl className='grid grid-cols-2 gap-px bg-border lg:grid-cols-4'>
                            {getFacts(member).map(({ label, value, className }) => (
                                <div key={label} className='flex min-w-0 flex-col gap-1 bg-card p-3'>
                                    <dt className='sp-micro-label leading-4'>{label}</dt>
                                    <dd className={cn('truncate text-sm leading-5 font-semibold tabular-nums', className)}>{value}</dd>
                                </div>
                            ))}
                            <MemberDetailStorageFact />
                        </dl>
                    </div>
                    <MemberDetailTabs
                        overview={
                            <MemberDetailOverview
                                permission={
                                    <section aria-labelledby='member-permission-heading' className='border-b border-border bg-card'>
                                        <div className={ADMIN_HEAD_BAR_CLASS}>
                                            <h2 id='member-permission-heading' className='flex items-center px-3 text-xs font-semibold'>
                                                권한과 한도
                                            </h2>
                                        </div>
                                        <MemberDetailPermissionForm />
                                    </section>
                                }
                                lists={
                                    <>
                                        <div className='border-b border-border'>
                                            <div className='grid gap-px bg-border xl:grid-cols-2'>
                                                <MemberDetailSessions pairedRowCount={member.accounts.length} />
                                                <MemberDetailListSection
                                                    headingId='member-accounts-heading'
                                                    title='연결된 계정'
                                                    count={member.accounts.length}
                                                    footStatus={`연결됨 ${connectedAccountCount} · 만료 ${member.accounts.length - connectedAccountCount}`}>
                                                    {member.accounts.length === 0 ? (
                                                        <Empty title='연결된 계정이 없습니다' className='h-36 min-h-0 p-3' />
                                                    ) : (
                                                        <ul>
                                                            {member.accounts.map((account) => (
                                                                <li key={account.id} className={ADMIN_ROW_CLASS.single}>
                                                                    <div className='flex min-w-0 flex-1 items-center gap-3 px-3'>
                                                                        <span className='w-16 shrink-0 truncate leading-normal text-foreground'>
                                                                            {account.providerLabel}
                                                                        </span>
                                                                        <span className='min-w-0 flex-1 truncate text-2xs leading-normal text-muted-foreground'>
                                                                            {account.identifier}
                                                                        </span>
                                                                        <time className='shrink-0 font-mono text-2xs leading-none text-muted-foreground tabular-nums @max-sm:hidden'>
                                                                            {account.statusChangedOn}
                                                                        </time>
                                                                        <Marker
                                                                            tone={ADMIN_ACCOUNT_STATUS_TONE[account.status]}
                                                                            label={ADMIN_ACCOUNT_STATUS_LABEL[account.status]}
                                                                            className='w-12 shrink-0'
                                                                        />
                                                                    </div>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    )}
                                                </MemberDetailListSection>
                                            </div>
                                        </div>
                                        <MemberDetailRecent />
                                    </>
                                }
                                properties={
                                    <>
                                        <section aria-labelledby='member-properties-heading' className='border-b border-border bg-card'>
                                            <div className={ADMIN_HEAD_BAR_CLASS}>
                                                <h2 id='member-properties-heading' className='flex items-center px-3 text-xs font-semibold'>
                                                    속성
                                                </h2>
                                            </div>
                                            <dl>
                                                {getProperties(member).map(({ label, value }) => (
                                                    <div
                                                        key={label}
                                                        className={cn(
                                                            ADMIN_ROW_CLASS.property,
                                                            'items-center justify-between gap-3 px-3 tabular-nums',
                                                        )}>
                                                        <dt className='shrink-0 text-muted-foreground'>{label}</dt>
                                                        <dd className='flex min-w-0 items-center text-foreground'>{value}</dd>
                                                    </div>
                                                ))}
                                            </dl>
                                        </section>
                                        <section aria-labelledby='member-danger-heading' className='bg-card'>
                                            <div className={ADMIN_HEAD_BAR_CLASS}>
                                                <h2 id='member-danger-heading' className='flex items-center px-3 text-xs font-semibold'>
                                                    주의가 필요한 작업
                                                </h2>
                                            </div>
                                            <ul>
                                                <li className={ADMIN_ROW_CLASS.single}>
                                                    <MemberDetailSuspendDialog />
                                                </li>
                                                <li className={cn(ADMIN_ROW_CLASS.single, 'last:border-b')}>
                                                    <MemberDetailDeleteDialog />
                                                </li>
                                            </ul>
                                        </section>
                                    </>
                                }
                            />
                        }
                        requests={<MemberDetailRequests />}
                        changes={<MemberDetailChanges />}
                    />
                </MemberDetailView>
            </AdminPane>
        </MemberDetailProvider>
    )
}
