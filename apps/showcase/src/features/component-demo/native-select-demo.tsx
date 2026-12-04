import type { FC } from 'react'
import { Button } from '@shared/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@shared/ui/field'
import { Input } from '@shared/ui/input'
import { NativeSelect } from '@shared/ui/native-select'

const REGION_GROUPS = [
    {
        label: '아시아 태평양',
        regions: [
            { value: 'ap-northeast-2', label: 'ap-northeast-2 · 서울' },
            { value: 'ap-northeast-1', label: 'ap-northeast-1 · 도쿄' },
            { value: 'ap-southeast-1', label: 'ap-southeast-1 · 싱가포르' },
        ],
    },
    {
        label: '미주',
        regions: [
            { value: 'us-east-1', label: 'us-east-1 · 버지니아' },
            { value: 'us-west-2', label: 'us-west-2 · 오리건' },
        ],
    },
] as const

const MEMBER_ROLES = [
    { value: 'viewer', label: '조회' },
    { value: 'member', label: '멤버' },
    { value: 'admin', label: '관리자' },
] as const

const BILLING_OWNERS = ['김하늘 · 재무팀', '박지수 · 운영팀'] as const

export const NativeSelectDemo: FC = () => (
    <div className='grid max-w-4xl gap-x-8 gap-y-5 lg:grid-cols-2'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>폼 필드 · 옵션 그룹</p>
            <Field>
                <FieldLabel htmlFor='native-select-demo-region'>기본 배포 리전</FieldLabel>
                <NativeSelect id='native-select-demo-region' name='region' defaultValue='ap-northeast-2'>
                    {REGION_GROUPS.map((group) => (
                        <optgroup key={group.label} label={group.label}>
                            {group.regions.map((region) => (
                                <option key={region.value} value={region.value}>
                                    {region.label}
                                </option>
                            ))}
                        </optgroup>
                    ))}
                </NativeSelect>
                <FieldDescription>새 프로젝트를 만들 때 처음 선택되는 리전입니다.</FieldDescription>
            </Field>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>같은 행 컨트롤 · 폭 지정</p>
            <Field>
                <FieldLabel htmlFor='native-select-demo-invite-email'>멤버 초대</FieldLabel>
                <div className='flex flex-wrap items-center gap-2'>
                    <Input id='native-select-demo-invite-email' type='email' placeholder='이메일 주소' className='min-w-0 flex-1 basis-24' />
                    <NativeSelect aria-label='역할' name='role' defaultValue='member' className='w-24 shrink-0'>
                        {MEMBER_ROLES.map((role) => (
                            <option key={role.value} value={role.value}>
                                {role.label}
                            </option>
                        ))}
                    </NativeSelect>
                    <Button className='shrink-0'>초대</Button>
                </div>
            </Field>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>오류 · 필수 선택</p>
            <Field>
                <FieldLabel htmlFor='native-select-demo-billing-owner' data-invalid='true'>
                    청구 담당자
                </FieldLabel>
                <NativeSelect id='native-select-demo-billing-owner' name='billing-owner' defaultValue='' required aria-invalid='true'>
                    <option value='' disabled>
                        담당자 선택
                    </option>
                    {BILLING_OWNERS.map((owner) => (
                        <option key={owner} value={owner}>
                            {owner}
                        </option>
                    ))}
                </NativeSelect>
                <FieldError>청구서를 받을 담당자를 선택해야 합니다.</FieldError>
            </Field>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>비활성</p>
            <Field>
                <FieldLabel htmlFor='native-select-demo-currency'>결제 통화</FieldLabel>
                <NativeSelect id='native-select-demo-currency' name='currency' defaultValue='krw' disabled>
                    <option value='krw'>KRW · 대한민국 원</option>
                    <option value='usd'>USD · 미국 달러</option>
                </NativeSelect>
                <FieldDescription>첫 결제 이후에는 통화를 바꿀 수 없습니다.</FieldDescription>
            </Field>
        </section>
    </div>
)
