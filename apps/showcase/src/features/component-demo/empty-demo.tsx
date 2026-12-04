import type { FC } from 'react'
import { FileText, FolderOpen, SearchX } from 'lucide-react'
import { Button } from '@shared/ui/button'
import { Empty } from '@shared/ui/empty'

export const EmptyDemo: FC = () => (
    <div className='grid max-w-4xl gap-4 lg:grid-cols-2'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>제목만</p>
            <Empty title='아직 배포 기록이 없습니다' className='flex-1 border border-border' />
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>아이콘 · 설명</p>
            <Empty
                icon={<FileText className='size-6' />}
                title='작성한 문서가 없습니다'
                description='워크스페이스에 만든 문서가 이곳에 표시됩니다.'
                className='flex-1 border border-border'
            />
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>단일 동작 · 필터 결과 없음</p>
            <Empty
                icon={<SearchX className='size-6' />}
                title='조건에 맞는 배포가 없습니다'
                description='환경이나 기간 필터를 바꿔 다시 찾아보세요.'
                action={
                    <Button variant='outline' size='sm'>
                        필터 초기화
                    </Button>
                }
                className='flex-1 border border-border'
            />
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>hasReticle · 시그널 프레임</p>
            <Empty
                hasReticle
                icon={<FolderOpen className='size-6' />}
                title='연결된 저장소가 없습니다'
                description='저장소를 연결하면 푸시할 때마다 자동으로 배포합니다.'
                action={<Button size='sm'>저장소 연결</Button>}
                className='flex-1 border border-border'
            />
        </section>
    </div>
)
