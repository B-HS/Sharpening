import type { FC } from 'react'
import { UserPlus } from 'lucide-react'
import { Button } from '@shared/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@shared/ui/field'
import { Input } from '@shared/ui/input'

const PROJECT_NAME = 'sharpening-console'

const CONCURRENT_BUILD_COUNT = 4

const REGION = 'ap-northeast-2 (서울)'

const INVALID_DOMAIN = 'console_sharpening'

const PROJECT_ID = 'prj_7f3k2m9q'

export const InputDemo: FC = () => (
    <div className='flex max-w-4xl flex-col gap-5'>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>텍스트 · URL · 이메일 · 숫자</p>
            <div className='grid gap-4 sm:grid-cols-2'>
                <Field>
                    <FieldLabel htmlFor='input-demo-project'>프로젝트 이름</FieldLabel>
                    <Input id='input-demo-project' defaultValue={PROJECT_NAME} autoComplete='off' />
                </Field>
                <Field>
                    <FieldLabel htmlFor='input-demo-webhook'>배포 웹훅 URL</FieldLabel>
                    <Input id='input-demo-webhook' type='url' placeholder='https://hooks.example.com' />
                </Field>
                <Field>
                    <FieldLabel htmlFor='input-demo-email'>알림 받을 이메일</FieldLabel>
                    <Input id='input-demo-email' type='email' placeholder='ops@example.com' />
                </Field>
                <Field>
                    <FieldLabel htmlFor='input-demo-builds'>동시 빌드 수</FieldLabel>
                    <Input id='input-demo-builds' type='number' min={1} max={8} defaultValue={CONCURRENT_BUILD_COUNT} className='tabular-nums' />
                </Field>
            </div>
        </section>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>비활성 · 읽기 전용 · 오류</p>
            <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
                <Field>
                    <FieldLabel htmlFor='input-demo-region'>리전</FieldLabel>
                    <Input id='input-demo-region' defaultValue={REGION} disabled />
                    <FieldDescription>리전은 생성 후 바꿀 수 없습니다.</FieldDescription>
                </Field>
                <Field>
                    <FieldLabel htmlFor='input-demo-project-id'>프로젝트 ID</FieldLabel>
                    <Input id='input-demo-project-id' defaultValue={PROJECT_ID} readOnly className='font-mono' />
                    <FieldDescription>API 호출에 쓰는 식별자입니다.</FieldDescription>
                </Field>
                <Field>
                    <FieldLabel htmlFor='input-demo-domain' data-invalid>
                        사용자 도메인
                    </FieldLabel>
                    <Input id='input-demo-domain' defaultValue={INVALID_DOMAIN} aria-invalid aria-describedby='input-demo-domain-error' />
                    <FieldError id='input-demo-domain-error'>도메인에는 밑줄(_)을 쓸 수 없습니다.</FieldError>
                </Field>
            </div>
        </section>
        <section className='flex flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>파일 · 같은 행 버튼</p>
            <div className='grid gap-4 sm:grid-cols-2'>
                <Field>
                    <FieldLabel htmlFor='input-demo-env-file'>환경 변수 파일</FieldLabel>
                    <Input id='input-demo-env-file' type='file' accept='.env,.txt' />
                </Field>
                <Field>
                    <FieldLabel htmlFor='input-demo-invite'>멤버 초대</FieldLabel>
                    <div className='flex gap-2'>
                        <Input id='input-demo-invite' type='email' placeholder='이메일 주소' className='flex-1' />
                        <Button variant='outline'>
                            <UserPlus />
                            초대
                        </Button>
                    </div>
                </Field>
            </div>
        </section>
    </div>
)
