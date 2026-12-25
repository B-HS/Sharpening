import { Mail } from 'lucide-react'
import type { FC } from 'react'
import { Empty } from '@shared/ui/empty'
import { AdminBottomBar } from '@widgets/admin-console/admin-bottom-bar'
import { AdminPane } from '@widgets/admin-console/admin-pane'

export const MessageEmptyScreen: FC = () => (
    <AdminPane label='메시지 본문' className='max-lg:hidden' bottomBar={<AdminBottomBar />}>
        <Empty icon={<Mail className='size-6' />} title='메시지를 선택하세요' className='flex-1' />
    </AdminPane>
)
