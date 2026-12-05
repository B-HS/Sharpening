import type { FC } from 'react'
import { Message } from '@shared/ui/message'
import { MessageScroller } from '@shared/ui/message-scroller'

const LONG_CONVERSATION = [
    { id: 'long-1', author: 'System', timestamp: '14:00:01', roleVariant: 'system', text: '세션 시작 · 워크스페이스 acme-platform' },
    { id: 'long-2', author: '김서연', timestamp: '14:00:09', roleVariant: 'user', text: '오늘 오전 배포의 에러율이 올라간 구간을 알려 줘.' },
    {
        id: 'long-3',
        author: 'Sharpening Agent',
        timestamp: '14:00:12',
        roleVariant: 'assistant',
        text: '10:20 부터 10:35 사이 5xx 응답이 평소의 4배로 늘었습니다.',
    },
    { id: 'long-4', author: '김서연', timestamp: '14:00:31', roleVariant: 'user', text: '그 시간대에 변경된 설정이 있었는지도 확인해 줘.' },
    {
        id: 'long-5',
        author: 'Sharpening Agent',
        timestamp: '14:00:36',
        roleVariant: 'assistant',
        text: '10:18 에 결제 서비스의 연결 풀 크기가 20 에서 8 로 줄었습니다.',
    },
    { id: 'long-6', author: '김서연', timestamp: '14:01:02', roleVariant: 'user', text: '이전 값으로 되돌리는 변경 요청을 만들어 줘.' },
    {
        id: 'long-7',
        author: 'Sharpening Agent',
        timestamp: '14:01:08',
        roleVariant: 'assistant',
        text: '연결 풀 크기를 20 으로 복구하는 변경 요청을 만들었습니다. 승인 후 바로 반영됩니다.',
    },
] as const

const SHORT_CONVERSATION = [
    { id: 'short-1', author: '김서연', timestamp: '15:12:40', roleVariant: 'user', text: '새 문서를 만들어 줘.' },
    { id: 'short-2', author: 'Sharpening Agent', timestamp: '15:12:43', roleVariant: 'assistant', text: '제목을 알려 주세요.' },
] as const

export const MessageScrollerDemo: FC = () => (
    <div className='flex max-w-2xl min-w-0 flex-col gap-5'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>긴 대화 · 스크롤하면 최신 메시지 이동 버튼 사용</p>
            <div className='flex h-72 min-w-0 flex-col border border-border bg-background'>
                <MessageScroller>
                    {LONG_CONVERSATION.map((entry) => (
                        <Message key={entry.id} author={entry.author} timestamp={entry.timestamp} roleVariant={entry.roleVariant}>
                            {entry.text}
                        </Message>
                    ))}
                </MessageScroller>
            </div>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>짧은 대화 · 스크롤 없음</p>
            <div className='flex h-52 min-w-0 flex-col border border-border bg-background'>
                <MessageScroller>
                    {SHORT_CONVERSATION.map((entry) => (
                        <Message key={entry.id} author={entry.author} timestamp={entry.timestamp} roleVariant={entry.roleVariant}>
                            {entry.text}
                        </Message>
                    ))}
                </MessageScroller>
            </div>
        </section>
    </div>
)
