import { SHARPNING_NATIVE_TOKENS } from '@sharpning/native/tokens'
import { Badge } from '@sharpning/shadcn/components/badge'
import { Button } from '@sharpning/shadcn/components/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@sharpning/shadcn/components/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@sharpning/shadcn/components/dialog'

const NATIVE_THEME = SHARPNING_NATIVE_TOKENS.themes.neutralDark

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
            </CardContent>
            <CardFooter>
                <dl className='flex gap-2 text-xs text-muted-foreground'>
                    <dt>native neutralDark background</dt>
                    <dd data-native-token='background'>{NATIVE_THEME.background}</dd>
                </dl>
            </CardFooter>
        </Card>
    </main>
)

export default HomePage
