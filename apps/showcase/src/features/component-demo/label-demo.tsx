import type { FC } from 'react'
import { Lock } from 'lucide-react'
import { Checkbox } from '@shared/ui/checkbox'
import { Input } from '@shared/ui/input'
import { Label } from '@shared/ui/label'

const WORKSPACE_NAME = 'Sharpening Core'

export const LabelDemo: FC = () => (
    <div className='grid max-w-4xl gap-5 lg:grid-cols-2'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>입력과 연결 · 보조 표시</p>
            <div className='flex flex-col gap-4'>
                <div className='flex flex-col gap-1.5'>
                    <Label htmlFor='label-demo-workspace'>워크스페이스 이름</Label>
                    <Input id='label-demo-workspace' defaultValue={WORKSPACE_NAME} autoComplete='off' />
                </div>
                <div className='flex flex-col gap-1.5'>
                    <Label htmlFor='label-demo-token'>
                        <Lock className='size-3.5 text-muted-foreground' aria-hidden='true' />
                        배포 토큰
                        <span className='font-normal text-muted-foreground'>선택</span>
                    </Label>
                    <Input id='label-demo-token' type='password' placeholder='토큰을 붙여 넣으세요' autoComplete='off' />
                </div>
            </div>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>체크박스 · 비활성 연동</p>
            <div className='flex items-center gap-2'>
                <Checkbox id='label-demo-preview' defaultChecked />
                <Label htmlFor='label-demo-preview'>브랜치마다 미리보기 배포 만들기</Label>
            </div>
            <div className='flex items-center gap-2'>
                <Checkbox id='label-demo-auto-merge' />
                <Label htmlFor='label-demo-auto-merge'>검사 통과 후 자동 병합</Label>
            </div>
            <div className='flex items-center gap-2'>
                <Checkbox id='label-demo-force-push' disabled />
                <Label htmlFor='label-demo-force-push'>기본 브랜치 강제 푸시 허용</Label>
            </div>
        </section>
    </div>
)
