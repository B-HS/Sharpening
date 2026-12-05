import type { AuditLogEntry, WorkspaceMember } from '@entities/workspace/workspace.schema'

export const INITIAL_WORKSPACE_MEMBERS: readonly WorkspaceMember[] = [
    { id: 'mem-1', initials: 'HS', name: '변현석', email: 'owner@sharpening.dev', role: 'OWNER' },
    { id: 'mem-2', initials: 'CI', name: 'CI Automation Bot', email: 'bot@sharpening.dev', role: 'DEPLOY' },
] as const

export const AUDIT_LOG_ENTRIES: readonly AuditLogEntry[] = [
    { id: 'aud-1', title: 'API 토큰 발급 (ci-release)', description: '2026-12-03 01:42 · ap-northeast-2', status: 'ACTIVE' },
    { id: 'aud-2', title: '2FA TOTP 정책 강제 활성화', description: '2026-12-02 18:10 · ap-northeast-2', status: 'OK' },
    { id: 'aud-3', title: '청구 한도 250만원 상향 승인', description: '2026-12-01 11:05 · ap-northeast-2', status: 'OK' },
] as const
