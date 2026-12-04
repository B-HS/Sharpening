'use client'

import { useState, type FC } from 'react'
import type { WorkspaceInviteValues, WorkspaceMember } from '@entities/workspace/workspace.schema'
import { WorkspaceDeleteDialog } from '@features/workspace-settings/workspace-delete-dialog.client'
import { WorkspaceInviteDialog } from '@features/workspace-settings/workspace-invite-dialog.client'
import { Avatar, AvatarFallback } from '@shared/ui/avatar'
import { Badge } from '@shared/ui/badge'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@shared/ui/card'
import { Item } from '@shared/ui/item'

const ROLE_VARIANT = {
    OWNER: 'signal',
    DEPLOY: 'secondary',
    MEMBER: 'outline',
} as const

type WorkspaceMembersCardProps = {
    initialMembers: readonly WorkspaceMember[]
}

export const WorkspaceMembersCard: FC<WorkspaceMembersCardProps> = ({ initialMembers }) => {
    const [members, setMembers] = useState<readonly WorkspaceMember[]>(initialMembers)

    const handleInviteMember = (values: WorkspaceInviteValues) => {
        const localPart = values.email.split('@')[0] ?? 'user'
        const initials = localPart.slice(0, 2).toUpperCase()
        const newMember: WorkspaceMember = {
            id: `mem-${members.length + 1}`,
            initials,
            name: localPart,
            email: values.email,
            role: values.role,
        }
        setMembers((prev) => [...prev, newMember])
    }

    return (
        <div className='flex w-full flex-col gap-3'>
            <Card>
                <CardHeader className='h-10 flex-row items-stretch justify-between gap-2 py-0 pr-0 pl-3'>
                    <div className='flex items-center gap-2'>
                        <CardTitle>활성 구성원</CardTitle>
                        <span className='font-mono text-2xs leading-none text-muted-foreground tabular-nums'>({members.length})</span>
                        <CardDescription className='hidden sm:inline'>실시간 권한 동기화</CardDescription>
                    </div>
                    <WorkspaceInviteDialog onInviteMember={handleInviteMember} />
                </CardHeader>
                <CardContent className='p-0'>
                    {members.map((member) => (
                        <Item
                            key={member.id}
                            leading={
                                <Avatar>
                                    <AvatarFallback>{member.initials}</AvatarFallback>
                                </Avatar>
                            }
                            title={member.name}
                            description={member.email}
                            trailing={<Badge variant={ROLE_VARIANT[member.role]}>{member.role}</Badge>}
                        />
                    ))}
                </CardContent>
                <CardFooter className='h-9 items-stretch justify-between py-0 pr-0 pl-3'>
                    <span className='flex items-center text-2xs leading-none text-muted-foreground'>위험 구역 작업은 2차 확인이 필요합니다.</span>
                    <WorkspaceDeleteDialog />
                </CardFooter>
            </Card>
        </div>
    )
}
