import { z } from 'zod'

export const workspaceGeneralSchema = z.object({
    workspaceName: z.string().trim().min(2, '워크스페이스 이름은 2자 이상이어야 합니다.').max(40, '40자 이하로 입력하세요.'),
    billingCurrency: z.enum(['krw', 'usd', 'jpy']),
    planTier: z.enum(['starter', 'pro']),
    budgetCapManwon: z.number().min(50).max(500),
})

export type WorkspaceGeneralValues = z.infer<typeof workspaceGeneralSchema>

export const workspaceInviteSchema = z.object({
    email: z.string().trim().email('유효한 이메일 주소를 입력하세요.'),
    role: z.enum(['MEMBER', 'DEPLOY']),
})

export type WorkspaceInviteValues = z.infer<typeof workspaceInviteSchema>

export type WorkspaceMember = {
    id: string
    initials: string
    name: string
    email: string
    role: 'OWNER' | 'DEPLOY' | 'MEMBER'
}

export type AuditLogEntry = {
    id: string
    title: string
    description: string
    status: 'ACTIVE' | 'OK'
}
