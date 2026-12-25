import { ADMIN_ROUTE } from '@entities/admin-console/admin-console.constant'
import type {
    AdminAttentionItem,
    AdminOverviewMetric,
    AdminOverviewPeriod,
    AdminRequest,
    AdminServiceUsage,
} from '@entities/admin-console/admin-console.type'

export const ADMIN_OVERVIEW_METRICS: Readonly<Record<AdminOverviewPeriod, readonly AdminOverviewMetric[]>> = {
    '24h': [
        { id: 'members', label: '회원', value: 24, valueLabel: '24', changeLabel: '변동 없음', trend: 'flat' },
        { id: 'requests', label: 'API 요청', value: 3182, valueLabel: '3,182', changeLabel: '+4.1%', trend: 'up' },
        { id: 'error-rate', label: '오류율', value: 0.42, valueLabel: '0.42%', changeLabel: '+0.08%p', trend: 'up' },
        { id: 'storage', label: '저장 용량', value: 834.4, valueLabel: '834.4GB', changeLabel: '+1.2GB', trend: 'up' },
    ],
    '7d': [
        { id: 'members', label: '회원', value: 24, valueLabel: '24', changeLabel: '+1명', trend: 'up' },
        { id: 'requests', label: 'API 요청', value: 19846, valueLabel: '19,846', changeLabel: '-2.7%', trend: 'down' },
        { id: 'error-rate', label: '오류율', value: 0.31, valueLabel: '0.31%', changeLabel: '-0.05%p', trend: 'down' },
        { id: 'storage', label: '저장 용량', value: 834.4, valueLabel: '834.4GB', changeLabel: '+9.8GB', trend: 'up' },
    ],
    '30d': [
        { id: 'members', label: '회원', value: 24, valueLabel: '24', changeLabel: '+1명', trend: 'up' },
        { id: 'requests', label: 'API 요청', value: 53691, valueLabel: '53,691', changeLabel: '+11.6%', trend: 'up' },
        { id: 'error-rate', label: '오류율', value: 0.36, valueLabel: '0.36%', changeLabel: '변동 없음', trend: 'flat' },
        { id: 'storage', label: '저장 용량', value: 834.4, valueLabel: '834.4GB', changeLabel: '+41.5GB', trend: 'up' },
    ],
}

export const ADMIN_ATTENTION_ITEMS: readonly AdminAttentionItem[] = [
    {
        id: 'att-1',
        level: 'destructive',
        title: '검색 응답 오류 신고',
        target: 'message',
        href: `${ADMIN_ROUTE.messages}/msg-2401`,
        elapsedLabel: '19분 전',
    },
    {
        id: 'att-2',
        level: 'destructive',
        title: '문세아 · 용량 한도 도달, 업로드 중단',
        target: 'member',
        href: `${ADMIN_ROUTE.members}/m-1022`,
        elapsedLabel: '3일 전',
    },
    {
        id: 'att-3',
        level: 'warning',
        title: '최유진 · 저장 용량 97% 사용',
        target: 'member',
        href: `${ADMIN_ROUTE.members}/m-1005`,
        elapsedLabel: '어제',
    },
    {
        id: 'att-4',
        level: 'warning',
        title: '한지호 · 정지 해제 요청',
        target: 'member',
        href: `${ADMIN_ROUTE.members}/m-1013`,
        elapsedLabel: '어제',
    },
    {
        id: 'att-5',
        level: 'warning',
        title: '황준서 · 저장 용량 99% 사용',
        target: 'member',
        href: `${ADMIN_ROUTE.members}/m-1017`,
        elapsedLabel: '4일 전',
    },
    {
        id: 'att-6',
        level: 'neutral',
        title: '개인정보 처리 방침 개정 검토',
        target: 'document',
        href: `${ADMIN_ROUTE.documents}/doc-303`,
        elapsedLabel: '어제',
    },
    { id: 'att-7', level: 'neutral', title: '역할 변경 요청', target: 'message', href: `${ADMIN_ROUTE.messages}/msg-2404`, elapsedLabel: '어제' },
    {
        id: 'att-8',
        level: 'neutral',
        title: '배로운 · 초대 뒤 접속 없음',
        target: 'member',
        href: `${ADMIN_ROUTE.members}/m-1024`,
        elapsedLabel: '3일 전',
    },
] as const

export const ADMIN_RECENT_REQUESTS: readonly AdminRequest[] = [
    { id: 'req-1', method: 'GET', path: '/v1/documents', statusCode: 200, durationMs: 42, occurredAt: '2026-12-25 08:59' },
    { id: 'req-2', method: 'POST', path: '/v1/search', statusCode: 500, durationMs: 3021, occurredAt: '2026-12-25 08:58' },
    {
        id: 'req-3',
        method: 'GET',
        path: '/v1/files/exports/2026-12/usage-report-by-workspace-and-service.csv',
        statusCode: 200,
        durationMs: 874,
        occurredAt: '2026-12-25 08:58',
    },
    { id: 'req-4', method: 'PATCH', path: '/v1/members/m-1005', statusCode: 200, durationMs: 88, occurredAt: '2026-12-25 08:57' },
    { id: 'req-5', method: 'GET', path: '/v1/health', statusCode: 200, durationMs: 0, occurredAt: '2026-12-25 08:57' },
    { id: 'req-6', method: 'PUT', path: '/v1/files/avatars', statusCode: 413, durationMs: 12, occurredAt: '2026-12-25 08:56' },
    { id: 'req-7', method: 'DELETE', path: '/v1/files/drafts/legacy', statusCode: 204, durationMs: 54, occurredAt: '2026-12-25 08:54' },
    { id: 'req-8', method: 'GET', path: '/v1/messages?filter=unread', statusCode: 200, durationMs: 35, occurredAt: '2026-12-25 08:53' },
    { id: 'req-9', method: 'POST', path: '/v1/sessions/refresh', statusCode: 401, durationMs: 9, occurredAt: '2026-12-25 08:51' },
    { id: 'req-10', method: 'GET', path: '/v1/members?page=2', statusCode: 200, durationMs: 47, occurredAt: '2026-12-25 08:50' },
    { id: 'req-11', method: 'GET', path: '/v1/documents/doc-999', statusCode: 404, durationMs: 16, occurredAt: '2026-12-25 08:48' },
    { id: 'req-12', method: 'POST', path: '/v1/messages/msg-2404/replies', statusCode: 201, durationMs: 142, occurredAt: '2026-12-25 08:46' },
] as const

export const ADMIN_SERVICE_USAGES_BY_PERIOD: Readonly<Record<AdminOverviewPeriod, readonly AdminServiceUsage[]>> = {
    '24h': [
        { id: 'svc-documents', service: 'documents', requests: 1084, errorRatePercent: 0.1, p95Ms: 131 },
        { id: 'svc-search', service: 'search', requests: 702, errorRatePercent: 1.14, p95Ms: 912 },
        { id: 'svc-members', service: 'members', requests: 521, errorRatePercent: 0.05, p95Ms: 72 },
        { id: 'svc-files', service: 'files', requests: 428, errorRatePercent: 0.7, p95Ms: 902 },
        { id: 'svc-messages', service: 'messages', requests: 243, errorRatePercent: 0, p95Ms: 64 },
        { id: 'svc-sessions', service: 'sessions', requests: 171, errorRatePercent: 0.58, p95Ms: 20 },
        { id: 'svc-exports', service: 'exports', requests: 33, errorRatePercent: 0, p95Ms: 1310 },
        { id: 'svc-webhooks', service: 'webhooks', requests: 0, errorRatePercent: 0, p95Ms: 0 },
    ],
    '7d': [
        { id: 'svc-documents', service: 'documents', requests: 6812, errorRatePercent: 0.1, p95Ms: 126 },
        { id: 'svc-search', service: 'search', requests: 4143, errorRatePercent: 0.82, p95Ms: 806 },
        { id: 'svc-members', service: 'members', requests: 3339, errorRatePercent: 0.03, p95Ms: 73 },
        { id: 'svc-files', service: 'files', requests: 2705, errorRatePercent: 0.52, p95Ms: 861 },
        { id: 'svc-messages', service: 'messages', requests: 1516, errorRatePercent: 0.07, p95Ms: 65 },
        { id: 'svc-sessions', service: 'sessions', requests: 1104, errorRatePercent: 0.36, p95Ms: 21 },
        { id: 'svc-exports', service: 'exports', requests: 227, errorRatePercent: 0, p95Ms: 1215 },
        { id: 'svc-webhooks', service: 'webhooks', requests: 0, errorRatePercent: 0, p95Ms: 0 },
    ],
    '30d': [
        { id: 'svc-documents', service: 'documents', requests: 18420, errorRatePercent: 0.12, p95Ms: 128 },
        { id: 'svc-search', service: 'search', requests: 11207, errorRatePercent: 0.97, p95Ms: 744 },
        { id: 'svc-members', service: 'members', requests: 9033, errorRatePercent: 0.04, p95Ms: 74 },
        { id: 'svc-files', service: 'files', requests: 7318, errorRatePercent: 0.61, p95Ms: 846 },
        { id: 'svc-messages', service: 'messages', requests: 4102, errorRatePercent: 0.1, p95Ms: 66 },
        { id: 'svc-sessions', service: 'sessions', requests: 2986, errorRatePercent: 0.33, p95Ms: 21 },
        { id: 'svc-exports', service: 'exports', requests: 625, errorRatePercent: 0, p95Ms: 1240 },
        { id: 'svc-webhooks', service: 'webhooks', requests: 0, errorRatePercent: 0, p95Ms: 0 },
    ],
}
