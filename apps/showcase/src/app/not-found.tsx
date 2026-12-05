import type { Metadata } from 'next'
import Link from 'next/link'
import { SearchX } from 'lucide-react'
import { Button } from '@shared/ui/button'

export const metadata: Metadata = {
    title: '페이지를 찾을 수 없음',
}

const NotFoundPage = () => (
    <div className='flex min-h-44 flex-1 flex-col items-center justify-center gap-2.5 p-6 text-center text-balance'>
        <div className='grid size-14 place-items-center text-muted-foreground'>
            <SearchX className='size-6' />
        </div>
        <h1 className='text-sm font-semibold text-foreground'>페이지를 찾을 수 없습니다</h1>
        <p className='max-w-xs text-xs leading-relaxed text-muted-foreground'>
            주소가 바뀌었거나 없는 페이지입니다. 메인이나 컴포넌트 개요에서 다시 찾아보세요.
        </p>
        <div className='mt-1'>
            <div className='flex flex-col gap-2 sm:flex-row'>
                <Button asChild>
                    <Link href='/'>메인으로 이동</Link>
                </Button>
                <Button asChild variant='outline'>
                    <Link href='/components'>컴포넌트 개요</Link>
                </Button>
            </div>
        </div>
    </div>
)

export default NotFoundPage
