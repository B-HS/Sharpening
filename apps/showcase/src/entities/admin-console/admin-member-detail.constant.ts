import { ADMIN_LAST_AGGREGATED_AT, ADMIN_OPERATOR, ADMIN_SUSPEND_PERIOD_LABEL } from '@entities/admin-console/admin-console.constant'
import type {
    AdminChange,
    AdminLinkedAccount,
    AdminMember,
    AdminMemberDetail,
    AdminMemberRole,
    AdminMemberSuspension,
    AdminRequest,
    AdminSession,
} from '@entities/admin-console/admin-console.type'
import { describeRoleChange, describeStorageLimitChange } from '@entities/admin-console/admin-format'
import { ADMIN_MEMBERS } from '@entities/admin-console/admin-member.constant'

const REQUEST_COUNT = 20
const MINUTE_MS = 60_000
const MINUTES_PER_DAY = 1440
const DATE_LENGTH = 10
const DATE_TIME_LENGTH = 16
const INVITED_TIME = '10:00'
const EMAIL_VERIFIED_TIME = '10:30'
const CHANGE_DAY_SPREAD = 5
const RECONNECT_REQUEST = { daysAgo: 22, time: '14:40' } as const

const REQUEST_TEMPLATES = [
    { method: 'GET', path: '/v1/documents', statusCode: 200, durationMs: 42 },
    { method: 'GET', path: '/v1/members/me', statusCode: 200, durationMs: 18 },
    { method: 'POST', path: '/v1/documents/doc-304/revisions', statusCode: 201, durationMs: 126 },
    { method: 'GET', path: '/v1/files/exports/2026-12/usage-report-by-workspace-and-service.csv', statusCode: 200, durationMs: 874 },
    { method: 'PATCH', path: '/v1/documents/doc-302', statusCode: 409, durationMs: 61 },
    { method: 'GET', path: '/v1/messages?filter=unread', statusCode: 200, durationMs: 35 },
    { method: 'PUT', path: '/v1/files/avatars', statusCode: 413, durationMs: 12 },
    { method: 'GET', path: '/v1/health', statusCode: 200, durationMs: 0 },
    { method: 'POST', path: '/v1/sessions/refresh', statusCode: 401, durationMs: 9 },
    { method: 'DELETE', path: '/v1/files/drafts/legacy', statusCode: 204, durationMs: 54 },
    { method: 'POST', path: '/v1/search', statusCode: 500, durationMs: 3021 },
] as const satisfies readonly Omit<AdminRequest, 'id' | 'occurredAt'>[]

const SESSION_TEMPLATES = [
    { deviceLabel: '노트북', browserLabel: 'Chrome 143', locationLabel: '서울', agoMinutes: 0 },
    { deviceLabel: '휴대전화', browserLabel: 'Safari 19', locationLabel: '서울', agoMinutes: 47 },
    { deviceLabel: '데스크톱', browserLabel: 'Firefox 146', locationLabel: '부산', agoMinutes: 1330 },
    { deviceLabel: '태블릿', browserLabel: 'Safari 18', locationLabel: '확인되지 않음', agoMinutes: 6105 },
] as const

const ACCOUNT_TEMPLATES = [
    { providerLabel: '이메일', status: 'connected' },
    { providerLabel: '사내 계정', status: 'connected' },
    { providerLabel: '문서 보관함', status: 'expired' },
    { providerLabel: '일정 연동', status: 'connected' },
] as const satisfies readonly Pick<AdminLinkedAccount, 'providerLabel' | 'status'>[]

const PREVIOUS_PERMISSION_BY_ROLE = {
    owner: { role: 'admin', storageLimitGb: 200 },
    admin: { role: 'editor', storageLimitGb: 100 },
    editor: { role: 'viewer', storageLimitGb: 50 },
    viewer: { role: 'editor', storageLimitGb: 100 },
} as const satisfies Readonly<Record<AdminMemberRole, Pick<AdminMember, 'role' | 'storageLimitGb'>>>

const SUSPENSION_BY_MEMBER_ID: Readonly<Partial<Record<string, AdminMemberSuspension>>> = {
    'm-1006': { reason: '결제 정보 미확인', period: 'indefinite', startedAt: '2026-12-01 09:00' },
    'm-1013': { reason: '비정상 로그인 시도 반복', period: '30d', startedAt: '2026-12-02 10:20' },
    'm-1022': { reason: '저장 용량 한도 초과 상태 지속', period: '7d', startedAt: '2026-12-22 14:00' },
}

const MEMO_BY_MEMBER_ID: Readonly<Partial<Record<string, string>>> = {
    'm-1003': '1분기 문서 개편 담당',
    'm-1005': '저장 용량 증설 요청 검토 중',
    'm-1008': '영문 문서 검수 담당. 연락은 이메일로만 받음.',
    'm-1022': '용량 정리 뒤 정지 해제 예정',
}

const shiftDateTime = (dateTime: string, agoMinutes: number) =>
    new Date(Date.parse(`${dateTime.replace(' ', 'T')}:00Z`) - agoMinutes * MINUTE_MS).toISOString().slice(0, DATE_TIME_LENGTH).replace('T', ' ')

const createRequests = (member: AdminMember, memberIndex: number): readonly AdminRequest[] => {
    const { lastSeenAt } = member

    if (lastSeenAt === null) {
        return []
    }

    return Array.from({ length: Math.min(REQUEST_COUNT, member.monthlyRequests) }, (_, index) => {
        const template = REQUEST_TEMPLATES[(memberIndex + index) % REQUEST_TEMPLATES.length]

        return { ...template, id: `${member.id}-req-${index + 1}`, occurredAt: shiftDateTime(lastSeenAt, index * (13 + (memberIndex % 5))) }
    })
}

const createSessions = (member: AdminMember, memberIndex: number): readonly AdminSession[] => {
    const { lastSeenAt } = member

    if (lastSeenAt === null || member.status === 'suspended') {
        return []
    }

    return SESSION_TEMPLATES.map(({ agoMinutes, ...template }, index) => ({
        ...template,
        id: `${member.id}-ses-${index + 1}`,
        ip: `203.0.113.${10 + memberIndex * 4 + index}`,
        lastActiveAt: shiftDateTime(lastSeenAt, agoMinutes),
        isCurrent: index === 0,
    }))
}

const getChangeDateTime = (memberIndex: number, suspension: AdminMemberSuspension | null, { daysAgo, time }: { daysAgo: number; time: string }) => {
    const baseDate = (suspension?.startedAt ?? ADMIN_LAST_AGGREGATED_AT).slice(0, DATE_LENGTH)
    const memberDaysAgo = suspension ? 0 : memberIndex % CHANGE_DAY_SPREAD

    return shiftDateTime(`${baseDate} ${time}`, (daysAgo + memberDaysAgo) * MINUTES_PER_DAY)
}

const createAccounts = (member: AdminMember, memberIndex: number, suspension: AdminMemberSuspension | null): readonly AdminLinkedAccount[] => {
    if (member.lastSeenAt === null) {
        return []
    }

    const expiredOn = shiftDateTime(getChangeDateTime(memberIndex, suspension, RECONNECT_REQUEST), MINUTES_PER_DAY).slice(0, DATE_LENGTH)

    return ACCOUNT_TEMPLATES.map((template, index) => ({
        ...template,
        id: `${member.id}-acc-${index + 1}`,
        identifier: member.email,
        statusChangedOn: template.status === 'expired' ? expiredOn : member.joinedOn,
    }))
}

const createAdminChanges = ({ role, storageLimitGb }: AdminMember, memberIndex: number, suspension: AdminMemberSuspension | null) => {
    const previous = PREVIOUS_PERMISSION_BY_ROLE[role]

    return [
        { actor: '김도윤', summary: describeStorageLimitChange(previous.storageLimitGb, storageLimitGb), daysAgo: 1, time: '16:20' },
        { actor: ADMIN_OPERATOR.name, summary: describeRoleChange(previous.role, role), daysAgo: 4, time: '11:05' },
        { actor: '시스템', summary: '2단계 인증 설정 안내 메일 발송', daysAgo: 10, time: '09:00' },
        { actor: '윤채원', summary: '문서 보관함 재연결 요청', ...RECONNECT_REQUEST },
    ].map(({ actor, summary, ...elapsed }) => ({ actor, summary, occurredAt: getChangeDateTime(memberIndex, suspension, elapsed) }))
}

const createChanges = (member: AdminMember, memberIndex: number, suspension: AdminMemberSuspension | null): readonly AdminChange[] => {
    const suspensionChanges = suspension
        ? [{ actor: ADMIN_OPERATOR.name, summary: `이용 정지(${ADMIN_SUSPEND_PERIOD_LABEL[suspension.period]})`, occurredAt: suspension.startedAt }]
        : []
    const changesAfterFirstVisit =
        member.lastSeenAt === null
            ? []
            : [
                  ...createAdminChanges(member, memberIndex, suspension),
                  { actor: '시스템', summary: '이메일 인증 완료', occurredAt: `${member.joinedOn} ${EMAIL_VERIFIED_TIME}` },
              ]
    const invitation = { actor: ADMIN_OPERATOR.name, summary: '회원 초대', occurredAt: `${member.joinedOn} ${INVITED_TIME}` }

    return [...suspensionChanges, ...changesAfterFirstVisit, invitation].map((change, index) => ({ ...change, id: `${member.id}-chg-${index + 1}` }))
}

export const ADMIN_MEMBER_DETAILS: readonly AdminMemberDetail[] = ADMIN_MEMBERS.map((member, memberIndex) => {
    const suspension = SUSPENSION_BY_MEMBER_ID[member.id] ?? null
    const changes = createChanges(member, memberIndex, suspension)

    return {
        ...member,
        signupChannelLabel: memberIndex % 3 === 0 ? '초대 링크' : '사내 계정',
        isEmailVerified: member.lastSeenAt !== null,
        isTwoFactorEnabled: member.role === 'owner' || member.role === 'admin' || memberIndex % 4 === 0,
        lastIp: member.lastSeenAt === null ? null : `203.0.113.${10 + memberIndex * 4}`,
        localeLabel: member.id === 'm-1008' ? 'English' : '한국어',
        timeZoneLabel: 'Asia/Seoul',
        memo: MEMO_BY_MEMBER_ID[member.id] ?? '',
        updatedAt: changes[0].occurredAt,
        suspension,
        sessions: createSessions(member, memberIndex),
        accounts: createAccounts(member, memberIndex, suspension),
        requests: createRequests(member, memberIndex),
        changes,
    }
})
