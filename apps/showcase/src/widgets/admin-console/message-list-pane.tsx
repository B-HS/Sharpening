import type { FC } from 'react'
import { ADMIN_MESSAGE_FILTER_LABEL, ADMIN_MESSAGE_FILTERS } from '@entities/admin-console/admin-console.constant'
import { MessageListFrame } from '@features/admin-console/message-list-frame.client'
import { MessageListHeading } from '@features/admin-console/message-list-heading.client'
import { MessageListPager } from '@features/admin-console/message-list-pager.client'
import { MessageListRange } from '@features/admin-console/message-list-range.client'
import { MessageListStateMenu } from '@features/admin-console/message-list-state-menu.client'
import { MessageList } from '@features/admin-console/message-list.client'
import { TabsContent, TabsList, TabsTrigger } from '@shared/ui/tabs'
import { AdminBottomBar } from '@widgets/admin-console/admin-bottom-bar'
import { AdminPane } from '@widgets/admin-console/admin-pane'

export const MessageListPane: FC = () => (
    <MessageListFrame>
        <AdminPane
            label='메시지 목록'
            title={<MessageListHeading />}
            actions={<MessageListStateMenu />}
            toolbar={
                <TabsList variant='fitted' aria-label='메시지 필터' className='shrink-0'>
                    {ADMIN_MESSAGE_FILTERS.map((filter) => (
                        <TabsTrigger key={filter} value={filter}>
                            {ADMIN_MESSAGE_FILTER_LABEL[filter]}
                        </TabsTrigger>
                    ))}
                </TabsList>
            }
            bottomBar={<AdminBottomBar status={<MessageListRange />} actions={<MessageListPager />} />}>
            {ADMIN_MESSAGE_FILTERS.map((filter) => (
                <TabsContent key={filter} value={filter} className='flex flex-1 flex-col overflow-clip'>
                    <MessageList />
                </TabsContent>
            ))}
        </AdminPane>
    </MessageListFrame>
)
