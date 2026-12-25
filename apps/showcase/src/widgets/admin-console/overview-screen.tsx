import type { FC } from 'react'
import { ADMIN_PANE_TITLE_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { ADMIN_FAILED_STATUS_CODE_MIN } from '@entities/admin-console/admin-console.constant'
import { ADMIN_DOCUMENTS } from '@entities/admin-console/admin-document.constant'
import { ADMIN_RECENT_REQUESTS } from '@entities/admin-console/admin-overview.constant'
import { AdminRequestRow } from '@features/admin-console/admin-request-row'
import { OverviewAggregateButton } from '@features/admin-console/overview-aggregate-button.client'
import { OverviewAggregatedAt } from '@features/admin-console/overview-aggregated-at.client'
import { OverviewAttentionSection } from '@features/admin-console/overview-attention-section.client'
import { OverviewContent } from '@features/admin-console/overview-content.client'
import { OverviewDocumentsSection } from '@features/admin-console/overview-documents-section.client'
import { OverviewMetrics } from '@features/admin-console/overview-metrics.client'
import { OverviewNewMembersSection } from '@features/admin-console/overview-new-members-section.client'
import { OverviewPeriodToggle } from '@features/admin-console/overview-period-toggle.client'
import { OverviewRequestsSheet } from '@features/admin-console/overview-requests-sheet.client'
import { OVERVIEW_ROW } from '@features/admin-console/overview-row.constant'
import { OverviewSection } from '@features/admin-console/overview-section.client'
import { OverviewServicesSection } from '@features/admin-console/overview-services-section.client'
import { OverviewStorageSection } from '@features/admin-console/overview-storage-section.client'
import { OverviewStoreProvider } from '@features/admin-console/overview-store-provider.client'
import { OverviewViewStateMenu } from '@features/admin-console/overview-view-state-menu.client'
import { AdminBottomBar } from '@widgets/admin-console/admin-bottom-bar'
import { AdminPane } from '@widgets/admin-console/admin-pane'

const FAILED_REQUEST_COUNT = ADMIN_RECENT_REQUESTS.filter(({ statusCode }) => statusCode >= ADMIN_FAILED_STATUS_CODE_MIN).length

const REQUEST_SUMMARY = `${ADMIN_RECENT_REQUESTS.length}건 중 실패 ${FAILED_REQUEST_COUNT}건`

const DOCUMENT_LIST_ITEMS = ADMIN_DOCUMENTS.map(({ id, title, kind, updatedAt }) => ({ id, title, kind, updatedAt }))

const SHEET_REQUEST_ROW_CLASS =
    'max-sm:h-14 max-sm:[&>div]:flex-wrap max-sm:[&>div]:content-center max-sm:[&>div]:gap-y-0.5 max-sm:[&_[data-slot=badge]]:me-auto max-sm:[&_[title]]:order-first max-sm:[&_[title]]:basis-full'

export const OverviewScreen: FC = () => (
    <OverviewStoreProvider>
        <AdminPane
            label='운영 개요'
            title={<h1 className={ADMIN_PANE_TITLE_CLASS}>운영 개요</h1>}
            actions={
                <>
                    <OverviewPeriodToggle />
                    <OverviewViewStateMenu />
                </>
            }
            bottomBar={<AdminBottomBar status={<OverviewAggregatedAt />} actions={<OverviewAggregateButton />} />}>
            <OverviewContent>
                <OverviewMetrics />
                <div className='grid shrink-0 grow grid-cols-1 gap-px bg-border lg:grid-cols-2 lg:grid-rows-[auto_1fr] 4xl:grid-rows-[auto_auto_1fr]'>
                    <OverviewAttentionSection />
                    <OverviewSection
                        id='requests'
                        title='최근 요청'
                        emptyTitle='요청이 없습니다'
                        note={REQUEST_SUMMARY}
                        hasSummaryNote
                        foot={
                            <OverviewRequestsSheet requestCount={ADMIN_RECENT_REQUESTS.length} description={REQUEST_SUMMARY}>
                                {ADMIN_RECENT_REQUESTS.map((request) => (
                                    <AdminRequestRow key={request.id} request={request} className={SHEET_REQUEST_ROW_CLASS} />
                                ))}
                            </OverviewRequestsSheet>
                        }
                        skeletonCells={['w-11', OVERVIEW_ROW.skeletonTitleClassName, 'w-10', 'w-14', 'hidden w-10 @md:block']}>
                        {ADMIN_RECENT_REQUESTS.slice(0, OVERVIEW_ROW.count).map((request) => (
                            <AdminRequestRow key={request.id} request={request} timeClassName='hidden @md:block' />
                        ))}
                    </OverviewSection>
                    <OverviewServicesSection />
                    <OverviewStorageSection />
                    <OverviewNewMembersSection />
                    <OverviewDocumentsSection documents={DOCUMENT_LIST_ITEMS} />
                </div>
            </OverviewContent>
        </AdminPane>
    </OverviewStoreProvider>
)
