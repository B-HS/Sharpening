import type { FC } from 'react'
import { ArrowDown, ArrowUp, Copy, Eye, Redo2, Send, Settings, Trash2, Undo2 } from 'lucide-react'
import { Button } from '@shared/ui/button'
import { ButtonGroup } from '@shared/ui/button-group'

export const ButtonGroupDemo: FC = () => (
    <div className='flex flex-col gap-5'>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>default · 가로 묶음 · 크기 default · sm</p>
            <div className='flex flex-wrap items-center gap-3'>
                <ButtonGroup aria-label='편집 기록'>
                    <Button variant='outline'>
                        <Undo2 />
                        되돌리기
                    </Button>
                    <Button variant='outline'>
                        <Redo2 />
                        다시 실행
                    </Button>
                </ButtonGroup>
                <ButtonGroup aria-label='문서 관리'>
                    <Button variant='outline' size='sm'>
                        <Copy />
                        복제
                    </Button>
                    <Button variant='outline' size='sm'>
                        보관
                    </Button>
                    <Button variant='destructive' size='sm'>
                        <Trash2 />
                        삭제
                    </Button>
                </ButtonGroup>
            </div>
        </section>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>vertical · 세로 묶음 · 비활성</p>
            <div className='flex flex-wrap items-start gap-3'>
                <ButtonGroup orientation='vertical' aria-label='섹션 순서'>
                    <Button variant='outline'>
                        <ArrowUp />
                        위로 이동
                    </Button>
                    <Button variant='outline' disabled>
                        <ArrowDown />
                        아래로 이동
                    </Button>
                </ButtonGroup>
                <ButtonGroup aria-label='편집 기록'>
                    <Button variant='outline'>
                        <Undo2 />
                        되돌리기
                    </Button>
                    <Button variant='outline' disabled>
                        <Redo2 />
                        다시 실행
                    </Button>
                </ButtonGroup>
            </div>
        </section>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>flush · 바 안 일체형 셀</p>
            <div className='flex h-10 items-stretch border border-border bg-card'>
                <span className='flex min-w-0 flex-1 items-center truncate px-3 text-xs font-semibold text-foreground'>릴리스 노트 초안</span>
                <ButtonGroup variant='flush' aria-label='문서 동작' className='shrink-0'>
                    <Button variant='ghost' size='bar'>
                        <Eye />
                        미리보기
                    </Button>
                    <Button variant='ghost' size='bar'>
                        <Send />
                        게시
                    </Button>
                    <Button variant='ghost' size='bar-icon' aria-label='문서 설정'>
                        <Settings />
                    </Button>
                </ButtonGroup>
            </div>
        </section>
    </div>
)
