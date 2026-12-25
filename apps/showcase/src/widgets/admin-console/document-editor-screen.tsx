import Link from 'next/link'
import type { FC } from 'react'
import { ADMIN_ROUTE } from '@entities/admin-console/admin-console.constant'
import type { AdminDocument } from '@entities/admin-console/admin-console.type'
import { DocumentEditorActions } from '@features/admin-console/document-editor-actions.client'
import { DocumentEditorBody } from '@features/admin-console/document-editor-body.client'
import { DocumentEditorGate } from '@features/admin-console/document-editor-gate.client'
import { DocumentEditorProvider } from '@features/admin-console/document-editor-provider.client'
import { DocumentEditorStateMenu } from '@features/admin-console/document-editor-state-menu.client'
import { DocumentEditorStatus } from '@features/admin-console/document-editor-status.client'
import { DocumentEditorTitle } from '@features/admin-console/document-editor-title.client'
import { DocumentEditorViewToggle } from '@features/admin-console/document-editor-view-toggle.client'
import { DocumentLeaveGuard } from '@features/admin-console/document-leave-guard.client'
import { DocumentProperties } from '@features/admin-console/document-properties.client'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from '@shared/ui/breadcrumb'
import { AdminBottomBar } from '@widgets/admin-console/admin-bottom-bar'
import { AdminPane } from '@widgets/admin-console/admin-pane'

type DocumentEditorScreenProps = {
    document: AdminDocument
}

export const DocumentEditorScreen: FC<DocumentEditorScreenProps> = ({ document }) => (
    <DocumentEditorProvider document={document}>
        <AdminPane
            label='문서 편집'
            back={{ href: ADMIN_ROUTE.documents, label: '문서 목록으로' }}
            title={
                <Breadcrumb className='min-w-0'>
                    <BreadcrumbList className='min-w-0 flex-nowrap whitespace-nowrap'>
                        <BreadcrumbItem className='max-md:hidden'>
                            <BreadcrumbLink asChild>
                                <Link href={ADMIN_ROUTE.documents}>문서</Link>
                            </BreadcrumbLink>
                        </BreadcrumbItem>
                        <BreadcrumbSeparator className='max-md:hidden' />
                        <BreadcrumbItem className='min-w-0'>
                            <DocumentEditorTitle />
                        </BreadcrumbItem>
                    </BreadcrumbList>
                </Breadcrumb>
            }
            actions={
                <>
                    <DocumentEditorViewToggle />
                    <div className='flex items-stretch max-md:hidden'>
                        <DocumentEditorStateMenu />
                    </div>
                </>
            }
            bottomBar={<AdminBottomBar status={<DocumentEditorStatus />} actions={<DocumentEditorActions />} />}>
            <DocumentEditorGate>
                <div className='relative flex flex-1 flex-col xl:flex-row'>
                    <DocumentEditorBody />
                    <DocumentProperties />
                </div>
            </DocumentEditorGate>
        </AdminPane>
        <DocumentLeaveGuard />
    </DocumentEditorProvider>
)
