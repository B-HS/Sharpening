import type { Metadata } from 'next'
import Link from 'next/link'
import { SearchX } from 'lucide-react'
import { Button } from '@shared/ui/button'
import { Empty } from '@shared/ui/empty'

export const metadata: Metadata = {
    title: '페이지를 찾을 수 없음',
}

const NotFoundPage = () => (
    <Empty
        icon={<SearchX className='size-6' />}
        title='페이지를 찾을 수 없습니다'
        description='주소가 바뀌었거나 없는 페이지입니다. 메인이나 컴포넌트 개요에서 다시 찾아보세요.'
        action={
            <div className='flex flex-col gap-2 sm:flex-row'>
                <Button asChild>
                    <Link href='/'>메인으로 이동</Link>
                </Button>
                <Button asChild variant='outline'>
                    <Link href='/components'>컴포넌트 개요</Link>
                </Button>
            </div>
        }
        className='flex-1 bg-transparent'
    />
)

export default NotFoundPage
