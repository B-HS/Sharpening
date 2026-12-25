export const ADMIN_BASE_ROUTE = '/examples/admin-console'

export const ADMIN_ROUTE = {
    overview: ADMIN_BASE_ROUTE,
    members: `${ADMIN_BASE_ROUTE}/members`,
    messages: `${ADMIN_BASE_ROUTE}/messages`,
    documents: `${ADMIN_BASE_ROUTE}/documents`,
} as const

export const ADMIN_NAV_ITEMS = [
    { id: 'overview', label: '운영 개요', href: ADMIN_ROUTE.overview },
    { id: 'members', label: '회원', href: ADMIN_ROUTE.members },
    { id: 'messages', label: '메시지', href: ADMIN_ROUTE.messages },
    { id: 'documents', label: '문서', href: ADMIN_ROUTE.documents },
] as const

export const ADMIN_OPERATOR = {
    name: '서하준',
    roleLabel: '소유자',
    email: 'hajun.seo@example.com',
} as const

export const ADMIN_LAST_AGGREGATED_AT = '2026-12-25 09:00'

export const ADMIN_VIEW_STATES = ['ready', 'loading', 'error', 'empty', 'forbidden'] as const

export const ADMIN_VIEW_STATE_LABEL = {
    ready: '정상',
    loading: '불러오는 중',
    error: '오류',
    empty: '빈 목록',
    forbidden: '권한 없음',
} as const

export const ADMIN_MEMBER_ROLES = ['owner', 'admin', 'editor', 'viewer'] as const

export const ADMIN_MEMBER_ROLE_LABEL = {
    owner: '소유자',
    admin: '관리자',
    editor: '편집자',
    viewer: '열람자',
} as const

export const ADMIN_MEMBER_ROLE_DESCRIPTION = {
    owner: '모든 설정과 결제',
    admin: '회원과 문서 관리',
    editor: '문서 작성과 수정',
    viewer: '읽기 전용',
} as const

export const ADMIN_MEMBER_STATUSES = ['active', 'suspended'] as const

export const ADMIN_MEMBER_STATUS_LABEL = {
    active: '활성',
    suspended: '정지',
} as const

export const ADMIN_MEMBER_STATUS_TONE = {
    active: 'success',
    suspended: 'destructive',
} as const

export const ADMIN_SUSPEND_PERIODS = ['7d', '30d', 'indefinite'] as const

export const ADMIN_SUSPEND_PERIOD_LABEL = {
    '7d': '7일',
    '30d': '30일',
    indefinite: '해제할 때까지',
} as const

export const ADMIN_ACCOUNT_STATUS_LABEL = {
    connected: '연결됨',
    expired: '만료',
} as const

export const ADMIN_ACCOUNT_STATUS_TONE = {
    connected: 'success',
    expired: 'warning',
} as const

export const ADMIN_FAILED_STATUS_CODE_MIN = 400

export const ADMIN_MESSAGE_FILTERS = ['all', 'unread', 'archived'] as const

export const ADMIN_MESSAGE_FILTER_LABEL = {
    all: '전체',
    unread: '안 읽음',
    archived: '보관',
} as const

export const ADMIN_DOCUMENT_KINDS = ['guide', 'notice', 'policy', 'release'] as const

export const ADMIN_DOCUMENT_KIND_LABEL = {
    guide: '안내',
    notice: '공지',
    policy: '정책',
    release: '변경 기록',
} as const

export const ADMIN_DOCUMENT_SLUG_PREFIX = 'help.example.com/docs/'

export const ADMIN_OVERVIEW_PERIODS = ['24h', '7d', '30d'] as const

export const ADMIN_OVERVIEW_PERIOD_LABEL = {
    '24h': '24시간',
    '7d': '7일',
    '30d': '30일',
} as const

export const ADMIN_ATTENTION_TARGET_LABEL = {
    member: '회원',
    message: '메시지',
    document: '문서',
} as const

export const ADMIN_ATTENTION_LEVEL_LABEL = {
    destructive: '긴급',
    warning: '주의',
    neutral: '확인',
} as const
