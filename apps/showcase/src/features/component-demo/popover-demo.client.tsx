'use client'

import { useState, type FC, type FormEvent } from 'react'
import { Plus } from 'lucide-react'
import { Badge } from '@shared/ui/badge'
import { Button } from '@shared/ui/button'
import { Field, FieldLabel } from '@shared/ui/field'
import { Input } from '@shared/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@shared/ui/popover'

const ALIGN_HINTS = {
    start: '표면의 시작 끝을 트리거의 시작 끝에 맞춥니다.',
    center: '표면을 트리거 가운데에 맞춥니다.',
    end: '표면의 끝을 트리거의 끝에 맞춥니다. 화면 오른쪽 끝 트리거에 씁니다.',
} as const

const ALIGNS = ['start', 'center', 'end'] as const

const INITIAL_ENV_KEYS = ['DATABASE_URL', 'SENTRY_DSN'] as const

export const PopoverDemo: FC = () => {
    const [isEnvPopoverOpen, setIsEnvPopoverOpen] = useState(false)
    const [envKeys, setEnvKeys] = useState<readonly string[]>(INITIAL_ENV_KEYS)

    const handleEnvSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const submittedKey = new FormData(event.currentTarget).get('env-key')
        const normalizedKey = typeof submittedKey === 'string' ? submittedKey.trim().toUpperCase() : ''
        setEnvKeys((previous) => (normalizedKey === '' || previous.includes(normalizedKey) ? previous : [...previous, normalizedKey]))
        setIsEnvPopoverOpen(false)
    }

    return (
        <div className='flex flex-col gap-5'>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>정렬 · align</p>
                <div className='flex max-w-md items-center justify-between gap-2'>
                    {ALIGNS.map((align) => (
                        <Popover key={align}>
                            <PopoverTrigger asChild>
                                <Button variant='outline'>{align}</Button>
                            </PopoverTrigger>
                            <PopoverContent align={align} className='flex flex-col gap-1 p-3'>
                                <p className='font-mono text-2xs text-muted-foreground'>align=&apos;{align}&apos;</p>
                                <p className='text-xs text-foreground'>{ALIGN_HINTS[align]}</p>
                            </PopoverContent>
                        </Popover>
                    ))}
                </div>
            </section>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>구분선이 있는 패널 · 영역별 패딩</p>
                <div className='flex flex-wrap items-center gap-3'>
                    <Popover open={isEnvPopoverOpen} onOpenChange={setIsEnvPopoverOpen}>
                        <PopoverTrigger asChild>
                            <Button variant='outline'>
                                <Plus />
                                환경 변수 추가
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent align='start' className='w-80'>
                            <form onSubmit={handleEnvSubmit}>
                                <div className='flex flex-col gap-1 border-b border-border px-3 py-2.5'>
                                    <p className='text-xs font-semibold text-foreground'>환경 변수 추가</p>
                                    <p className='text-2xs text-muted-foreground'>다음 배포부터 production 환경에 적용됩니다.</p>
                                </div>
                                <div className='flex flex-col gap-3 p-3'>
                                    <Field>
                                        <FieldLabel htmlFor='popover-demo-env-key'>키</FieldLabel>
                                        <Input id='popover-demo-env-key' name='env-key' placeholder='REDIS_URL' autoComplete='off' required />
                                    </Field>
                                    <Field>
                                        <FieldLabel htmlFor='popover-demo-env-value'>값</FieldLabel>
                                        <Input id='popover-demo-env-value' name='env-value' type='password' autoComplete='off' required />
                                    </Field>
                                </div>
                                <div className='flex items-center justify-end gap-2 border-t border-border bg-muted/35 p-3'>
                                    <Button type='button' variant='ghost' size='sm' onClick={() => setIsEnvPopoverOpen(false)}>
                                        취소
                                    </Button>
                                    <Button type='submit' size='sm'>
                                        추가
                                    </Button>
                                </div>
                            </form>
                        </PopoverContent>
                    </Popover>
                    <p className='text-xs text-muted-foreground'>
                        production 환경 변수 <span className='text-foreground tabular-nums'>{envKeys.length}</span>개
                    </p>
                </div>
                <div className='flex min-w-0 flex-wrap gap-1.5'>
                    {envKeys.map((envKey) => (
                        <Badge key={envKey} variant='outline' className='font-mono'>
                            {envKey}
                        </Badge>
                    ))}
                </div>
            </section>
        </div>
    )
}
