import { SHARPENING_NATIVE_TOKENS } from '@sharpening/native/tokens'
import { Badge } from '@sharpening/core/components/badge'
import { Button } from '@sharpening/core/components/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@sharpening/core/components/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@sharpening/core/components/dialog'
import { ScrollbarToc } from '@sharpening/core/components/scrollbar-toc'
import { LocaleProvider } from '@sharpening/core/lib/locale'

const NATIVE_THEME = SHARPENING_NATIVE_TOKENS.themes.neutralDark

const ENGLISH_LABELS = { dialog: { close: 'Close dialog' } }

const ARTICLE_SECTIONS = [
    { id: 'install', title: '설치', body: 'tarball 네 개를 한 명령으로 함께 설치합니다.' },
    { id: 'theme', title: '테마', body: '전역 CSS 에서 테마와 리셋, 레이아웃, 컴포넌트 층을 불러옵니다.' },
    { id: 'components', title: '컴포넌트', body: '서버 컴포넌트 페이지에서 패키지 컴포넌트를 그대로 렌더링합니다.' },
    { id: 'indicator', title: '스크롤 인디케이터', body: '본문 헤딩의 위치를 뷰포트 가장자리 막대로 표시합니다.' },
    { id: 'verify', title: '검증', body: '빌드와 서버 응답, 브라우저 계산 스타일을 차례로 확인합니다.' },
] as const

const HomePage = () => (
    <main className='flex flex-col gap-4 p-4'>
        <Card>
            <CardHeader>
                <CardTitle>패키지 방식 소비자</CardTitle>
                <CardDescription>서버 컴포넌트 페이지가 서버 렌더링 컴포넌트와 클라이언트 컴포넌트를 함께 씁니다.</CardDescription>
            </CardHeader>
            <CardContent className='flex items-center gap-2'>
                <Badge>RSC</Badge>
                <Button>기본 버튼</Button>
                <LocaleProvider locale='en' labels={ENGLISH_LABELS}>
                    <Dialog>
                        <DialogTrigger className='sp-btn' data-variant='outline'>
                            대화상자 열기
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>대화상자</DialogTitle>
                                <DialogDescription>use client 컴포넌트가 하이드레이션된 뒤 열립니다.</DialogDescription>
                            </DialogHeader>
                        </DialogContent>
                    </Dialog>
                </LocaleProvider>
            </CardContent>
            <CardFooter>
                <dl className='flex gap-2 text-xs text-muted-foreground'>
                    <dt>native neutralDark background</dt>
                    <dd data-native-token='background'>{NATIVE_THEME.background}</dd>
                </dl>
            </CardFooter>
        </Card>
        <article className='flex flex-col'>
            {ARTICLE_SECTIONS.map((section) => (
                <section key={section.id} className='flex min-h-[80vh] flex-col gap-2 border-t border-border py-4'>
                    <h2 className='text-sm font-semibold'>{section.title}</h2>
                    <p className='text-xs text-muted-foreground'>{section.body}</p>
                </section>
            ))}
        </article>
        <ScrollbarToc />
    </main>
)

export default HomePage
