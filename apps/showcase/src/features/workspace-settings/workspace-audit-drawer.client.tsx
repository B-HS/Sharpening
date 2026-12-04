'use client'

import type { FC, ReactNode } from 'react'
import { Button } from '@shared/ui/button'
import { Drawer, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger } from '@shared/ui/drawer'

type WorkspaceAuditDrawerProps = {
    children: ReactNode
}

export const WorkspaceAuditDrawer: FC<WorkspaceAuditDrawerProps> = ({ children }) => (
    <Drawer>
        <DrawerTrigger asChild>
            <Button variant='outline' size='bar' className='border-r-0 border-l border-border'>
                감사 로그
            </Button>
        </DrawerTrigger>
        <DrawerContent>
            <DrawerHeader>
                <DrawerTitle>최근 보안 변경 이력</DrawerTitle>
                <DrawerDescription>상단 핸들을 아래로 드래그하거나 닫기 버튼으로 닫을 수 있습니다.</DrawerDescription>
            </DrawerHeader>
            <div className='overflow-y-auto p-4'>{children}</div>
        </DrawerContent>
    </Drawer>
)
