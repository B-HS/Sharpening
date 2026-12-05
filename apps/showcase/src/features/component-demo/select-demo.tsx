import { Fragment, type FC } from 'react'
import { RefreshCw } from 'lucide-react'
import { Button } from '@shared/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@shared/ui/field'
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectSeparator, SelectTrigger, SelectValue } from '@shared/ui/select'

const REGION_GROUPS = [
    {
        label: '아시아 태평양',
        regions: [
            { value: 'ap-northeast-2', label: '서울 · ap-northeast-2', isDisabled: false },
            { value: 'ap-northeast-1', label: '도쿄 · ap-northeast-1', isDisabled: false },
        ],
    },
    {
        label: '미주',
        regions: [
            { value: 'us-east-1', label: '버지니아 · us-east-1', isDisabled: false },
            { value: 'sa-east-1', label: '상파울루 · 준비 중', isDisabled: true },
        ],
    },
] as const

const SORT_OPTIONS = [
    { value: 'recent', label: '최근 배포순' },
    { value: 'name', label: '이름순' },
    { value: 'duration', label: '빌드 시간순' },
] as const

const BILLING_OWNERS = [
    { value: 'kim-haneul', label: '김하늘 · 재무팀' },
    { value: 'park-jisu', label: '박지수 · 운영팀' },
] as const

const ENVIRONMENTS = [
    { value: 'all', label: '전체 환경' },
    { value: 'production', label: 'Production' },
    { value: 'staging', label: 'Staging' },
    { value: 'preview', label: 'Preview' },
] as const

export const SelectDemo: FC = () => (
    <div className='grid max-w-4xl gap-x-8 gap-y-5 lg:grid-cols-2'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>폼 필드 · 그룹 · 구분선 · 항목 비활성</p>
            <Field>
                <FieldLabel htmlFor='select-demo-region'>배포 리전</FieldLabel>
                <Select name='region'>
                    <SelectTrigger id='select-demo-region'>
                        <SelectValue placeholder='리전 선택' />
                    </SelectTrigger>
                    <SelectContent>
                        {REGION_GROUPS.map((group, groupIndex) => (
                            <Fragment key={group.label}>
                                {groupIndex > 0 && <SelectSeparator />}
                                <SelectGroup>
                                    <SelectLabel>{group.label}</SelectLabel>
                                    {group.regions.map((region) => (
                                        <SelectItem key={region.value} value={region.value} disabled={region.isDisabled}>
                                            {region.label}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            </Fragment>
                        ))}
                    </SelectContent>
                </Select>
                <FieldDescription>선택하지 않으면 워크스페이스 기본 리전에 배포합니다.</FieldDescription>
            </Field>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>같은 행 컨트롤 · 비활성</p>
            <div className='flex flex-wrap items-center gap-2'>
                <Select defaultValue='recent'>
                    <SelectTrigger aria-label='배포 목록 정렬' className='w-36'>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {SORT_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                                {option.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Button variant='outline'>적용</Button>
            </div>
            <div className='flex flex-wrap items-center gap-2'>
                <Select defaultValue='production' disabled>
                    <SelectTrigger aria-label='보호된 배포 환경' className='w-36'>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {ENVIRONMENTS.map((environment) => (
                            <SelectItem key={environment.value} value={environment.value}>
                                {environment.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <span className='min-w-0 text-2xs text-muted-foreground'>보호된 환경은 관리자만 바꿀 수 있습니다.</span>
            </div>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>오류 · 필수 선택</p>
            <Field>
                <FieldLabel htmlFor='select-demo-billing-owner' data-invalid='true'>
                    청구 담당자
                </FieldLabel>
                <Select name='billing-owner' required>
                    <SelectTrigger id='select-demo-billing-owner' aria-invalid='true'>
                        <SelectValue placeholder='담당자 선택' />
                    </SelectTrigger>
                    <SelectContent>
                        {BILLING_OWNERS.map((owner) => (
                            <SelectItem key={owner.value} value={owner.value}>
                                {owner.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <FieldError>청구서를 받을 담당자를 선택해야 합니다.</FieldError>
            </Field>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>바 안 셀 · 한쪽 선만</p>
            <div className='flex h-10 items-stretch border border-border bg-card'>
                <span className='flex min-w-0 flex-1 items-center truncate px-3 text-xs font-semibold text-foreground'>배포 기록</span>
                <Select defaultValue='all'>
                    <SelectTrigger aria-label='배포 환경 선택' className='h-full w-36 shrink-0 rounded-none border-0 border-s border-border px-3'>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {ENVIRONMENTS.map((environment) => (
                            <SelectItem key={environment.value} value={environment.value}>
                                {environment.label}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Button variant='ghost' size='bar-icon' className='border-s border-border' aria-label='배포 기록 새로고침'>
                    <RefreshCw />
                </Button>
            </div>
        </section>
    </div>
)
