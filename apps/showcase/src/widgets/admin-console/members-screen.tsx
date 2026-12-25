import type { FC } from 'react'
import { ADMIN_PANE_TITLE_CLASS } from '@entities/admin-console/admin-console-layout.constant'
import { MembersContent } from '@features/admin-console/members-content.client'
import { MembersCount } from '@features/admin-console/members-count.client'
import { MembersFilterBar } from '@features/admin-console/members-filter-bar.client'
import { MembersPagination } from '@features/admin-console/members-pagination.client'
import { MembersStatus } from '@features/admin-console/members-status.client'
import { MembersStoreProvider } from '@features/admin-console/members-store-provider.client'
import { AdminBottomBar } from '@widgets/admin-console/admin-bottom-bar'
import { AdminPane } from '@widgets/admin-console/admin-pane'

export const MembersScreen: FC = () => (
    <MembersStoreProvider>
        <AdminPane
            label='회원 목록'
            title={
                <>
                    <h1 className={ADMIN_PANE_TITLE_CLASS}>회원</h1>
                    <MembersCount />
                </>
            }
            toolbar={<MembersFilterBar />}
            bottomBar={<AdminBottomBar status={<MembersStatus />} actions={<MembersPagination />} />}>
            <MembersContent />
        </AdminPane>
    </MembersStoreProvider>
)
