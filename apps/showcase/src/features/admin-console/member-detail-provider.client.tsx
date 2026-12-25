'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useRef, useState, type FC, type ReactNode } from 'react'
import { FormProvider, useForm } from 'react-hook-form'
import { ADMIN_OPERATOR, ADMIN_SUSPEND_PERIOD_LABEL } from '@entities/admin-console/admin-console.constant'
import { adminMemberPermissionSchema, type AdminMemberPermissionValues } from '@entities/admin-console/admin-console.schema'
import type { AdminMemberDetail } from '@entities/admin-console/admin-console.type'
import { formatAdminDateTime } from '@entities/admin-console/admin-format'
import {
    MemberDetailContext,
    type MemberDetailCheckState,
    type MemberDetailTab,
    type MemberDetailValue,
} from '@features/admin-console/member-detail-context.client'
import { describePermissionChanges } from '@features/admin-console/member-detail-permission-changes.client'
import { readPermissionDraft, saveMember, useMemberRecords } from '@features/admin-console/member-detail-store.client'
import { useCurrentMembers } from '@features/admin-console/members-current.client'

const toPermissionValues = ({ role, storageLimitGb, memo }: AdminMemberPermissionValues) => ({ role, storageLimitGb, memo })

const toFormDefaults = (values: AdminMemberPermissionValues) => ({
    ...values,
    storageLimitGb: Number.isNaN(values.storageLimitGb) ? undefined : values.storageLimitGb,
})

const createPermissionSchema = (storageUsedGb: number, isLastOwner: boolean) => {
    const minLimitGb = Math.ceil(storageUsedGb)

    return adminMemberPermissionSchema.extend({
        role: adminMemberPermissionSchema.shape.role.refine((role) => role === 'owner' || !isLastOwner, '활성 소유자는 한 명 이상 있어야 합니다.'),
        storageLimitGb: adminMemberPermissionSchema.shape.storageLimitGb.min(
            minLimitGb,
            `${storageUsedGb}GB 사용 중입니다. ${minLimitGb}GB 이상으로 입력하세요.`,
        ),
    })
}

type MemberDetailProviderProps = {
    initialMember: AdminMemberDetail
    children: ReactNode
}

export const MemberDetailProvider: FC<MemberDetailProviderProps> = ({ initialMember, children }) => {
    const tabTriggersRef: MemberDetailValue['tabTriggersRef'] = useRef({})

    const { savedById, deletedIds } = useMemberRecords()
    const member = savedById[initialMember.id] ?? initialMember
    const activeOwners = useCurrentMembers().filter(({ role, status }) => role === 'owner' && status === 'active')
    const isLastOwner = activeOwners.length === 1 && activeOwners[0].id === member.id

    const [wasDeletedBeforeOpen] = useState(() => deletedIds.includes(initialMember.id))
    const [formDefaults] = useState(() => toFormDefaults(readPermissionDraft(initialMember.id) ?? toPermissionValues(member)))
    const [checkState, setCheckState] = useState<MemberDetailCheckState>('ready')
    const [tab, setTab] = useState<MemberDetailTab>('overview')

    const form = useForm<AdminMemberPermissionValues>({
        resolver: zodResolver(createPermissionSchema(member.storageUsedGb, isLastOwner)),
        defaultValues: formDefaults,
    })

    const recordChanges = (patch: Partial<AdminMemberDetail>, summaries: readonly string[], occurredAt = formatAdminDateTime(new Date())) =>
        saveMember({
            ...member,
            ...patch,
            updatedAt: occurredAt,
            changes: [
                ...summaries.map((summary, index) => ({
                    id: `${member.id}-chg-${member.changes.length + summaries.length - index}`,
                    occurredAt,
                    actor: ADMIN_OPERATOR.name,
                    summary,
                })),
                ...member.changes,
            ],
        })

    const resetPermission = (values: AdminMemberPermissionValues) => form.reset(toPermissionValues(values), { keepFieldsRef: true })

    const handleValidPermission = (values: AdminMemberPermissionValues) => {
        const summaries = describePermissionChanges(member, values)

        if (summaries.length === 0) {
            return
        }

        recordChanges(values, summaries)
        resetPermission(values)
    }

    const detail: MemberDetailValue = {
        member,
        isLastOwner,
        viewState: wasDeletedBeforeOpen ? 'deleted' : checkState,
        tab,
        tabTriggersRef,
        setViewState: setCheckState,
        setTab,
        openTab: (nextTab) => {
            setTab(nextTab)
            tabTriggersRef.current[nextTab]?.focus()
        },
        savePermission: () => void form.handleSubmit(handleValidPermission, () => setTab('overview'))(),
        discardPermission: () => resetPermission(member),
        endSession: (sessionId) => {
            const session = member.sessions.find(({ id }) => id === sessionId)

            if (session) {
                recordChanges({ sessions: member.sessions.filter(({ id }) => id !== sessionId) }, [`${session.deviceLabel} 세션 종료`])
            }
        },
        endAllSessions: () => recordChanges({ sessions: [] }, [`활성 세션 ${member.sessions.length}개 모두 종료`]),
        suspend: ({ reason, period }) => {
            const startedAt = formatAdminDateTime(new Date())

            recordChanges(
                { status: 'suspended', suspension: { reason, period, startedAt }, sessions: [] },
                [`이용 정지(${ADMIN_SUSPEND_PERIOD_LABEL[period]})`],
                startedAt,
            )
        },
        resume: () => recordChanges({ status: 'active', suspension: null }, ['이용 정지 해제']),
    }

    return (
        <MemberDetailContext value={detail}>
            <FormProvider {...form}>{children}</FormProvider>
        </MemberDetailContext>
    )
}
