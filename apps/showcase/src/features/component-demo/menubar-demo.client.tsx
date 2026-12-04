'use client'

import { useState, type FC } from 'react'
import { Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarSeparator, MenubarShortcut, MenubarTrigger } from '@shared/ui/menubar'

const DOCUMENT_TITLE = '4분기 배포 회고.md'

export const MenubarDemo: FC = () => {
    const [lastAction, setLastAction] = useState<string | null>(null)

    return (
        <section className='flex max-w-3xl min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>문서 편집기 메뉴바 · 단축키 표시 · 구분선 · 비활성 항목</p>
            <div className='border border-border bg-card'>
                <Menubar>
                    <MenubarMenu>
                        <MenubarTrigger>파일</MenubarTrigger>
                        <MenubarContent>
                            <MenubarItem onSelect={() => setLastAction('새 문서')}>
                                새 문서
                                <MenubarShortcut>Ctrl+N</MenubarShortcut>
                            </MenubarItem>
                            <MenubarItem onSelect={() => setLastAction('사본 만들기')}>사본 만들기</MenubarItem>
                            <MenubarSeparator />
                            <MenubarItem onSelect={() => setLastAction('PDF로 내보내기')}>
                                PDF로 내보내기
                                <MenubarShortcut>Ctrl+P</MenubarShortcut>
                            </MenubarItem>
                            <MenubarItem onSelect={() => setLastAction('버전 기록 열기')}>버전 기록 열기</MenubarItem>
                        </MenubarContent>
                    </MenubarMenu>
                    <MenubarMenu>
                        <MenubarTrigger>편집</MenubarTrigger>
                        <MenubarContent>
                            <MenubarItem onSelect={() => setLastAction('실행 취소')}>
                                실행 취소
                                <MenubarShortcut>Ctrl+Z</MenubarShortcut>
                            </MenubarItem>
                            <MenubarItem disabled>
                                다시 실행
                                <MenubarShortcut>Ctrl+Shift+Z</MenubarShortcut>
                            </MenubarItem>
                            <MenubarSeparator />
                            <MenubarItem onSelect={() => setLastAction('찾기')}>
                                찾기
                                <MenubarShortcut>Ctrl+F</MenubarShortcut>
                            </MenubarItem>
                            <MenubarItem onSelect={() => setLastAction('바꾸기')}>
                                바꾸기
                                <MenubarShortcut>Ctrl+H</MenubarShortcut>
                            </MenubarItem>
                        </MenubarContent>
                    </MenubarMenu>
                    <MenubarMenu>
                        <MenubarTrigger>보기</MenubarTrigger>
                        <MenubarContent>
                            <MenubarItem onSelect={() => setLastAction('개요 패널 표시')}>개요 패널 표시</MenubarItem>
                            <MenubarItem onSelect={() => setLastAction('댓글 패널 표시')}>댓글 패널 표시</MenubarItem>
                            <MenubarSeparator />
                            <MenubarItem onSelect={() => setLastAction('확대')}>
                                확대
                                <MenubarShortcut>Ctrl+=</MenubarShortcut>
                            </MenubarItem>
                            <MenubarItem onSelect={() => setLastAction('축소')}>
                                축소
                                <MenubarShortcut>Ctrl+-</MenubarShortcut>
                            </MenubarItem>
                        </MenubarContent>
                    </MenubarMenu>
                </Menubar>
                <div className='flex flex-col gap-1 p-3 text-xs'>
                    <p className='truncate leading-normal font-medium text-foreground'>{DOCUMENT_TITLE}</p>
                    <p className='text-muted-foreground'>
                        마지막 실행 <span className={lastAction ? 'text-foreground' : undefined}>{lastAction ?? '없음'}</span>
                    </p>
                </div>
            </div>
        </section>
    )
}
