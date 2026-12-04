import type { FC } from 'react'
import { Download, Plus, RefreshCw, Settings, Trash2 } from 'lucide-react'
import { Button } from '@shared/ui/button'

const VARIANTS = ['default', 'outline', 'secondary', 'ghost', 'destructive', 'signal', 'link'] as const

const SIZES = ['xs', 'sm', 'default', 'lg'] as const

export const ButtonDemo: FC = () => (
    <div className='flex flex-col gap-5'>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>변형</p>
            <div className='flex flex-wrap items-center gap-2'>
                {VARIANTS.map((variant) => (
                    <Button key={variant} variant={variant}>
                        {variant}
                    </Button>
                ))}
            </div>
        </section>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>크기</p>
            <div className='flex flex-wrap items-center gap-2'>
                {SIZES.map((size) => (
                    <Button key={size} variant='outline' size={size}>
                        {size}
                    </Button>
                ))}
            </div>
        </section>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>아이콘과 텍스트 · 아이콘 전용 · 비활성</p>
            <div className='flex flex-wrap items-center gap-2'>
                <Button>
                    <Plus />새 배포
                </Button>
                <Button variant='outline'>
                    <Download />
                    내보내기
                </Button>
                <Button variant='destructive'>
                    <Trash2 />
                    삭제
                </Button>
                <Button variant='outline' size='icon' aria-label='새로고침'>
                    <RefreshCw />
                </Button>
                <Button variant='ghost' size='icon' aria-label='설정'>
                    <Settings />
                </Button>
                <Button disabled>저장</Button>
                <Button variant='outline' disabled>
                    취소
                </Button>
            </div>
        </section>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>바 크기</p>
            <div className='flex h-10 items-stretch border border-border bg-card'>
                <span className='flex min-w-0 flex-1 items-center truncate px-3 text-xs font-semibold text-foreground'>배포 목록</span>
                <Button variant='ghost' size='bar' className='border-l border-border'>
                    <RefreshCw />
                    새로고침
                </Button>
                <Button variant='ghost' size='bar' className='border-l border-border'>
                    <Download />
                    내보내기
                </Button>
                <Button variant='ghost' size='bar-icon' className='border-l border-border' aria-label='설정'>
                    <Settings />
                </Button>
            </div>
        </section>
    </div>
)
