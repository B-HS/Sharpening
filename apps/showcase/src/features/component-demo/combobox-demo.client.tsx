'use client'

import { useState, type FC } from 'react'
import { Rocket } from 'lucide-react'
import { Button } from '@shared/ui/button'
import { Combobox } from '@shared/ui/combobox'

const SERVICE_OPTIONS = [
    { value: 'api-gateway', label: 'api-gateway' },
    { value: 'auth-service', label: 'auth-service' },
    { value: 'billing-worker', label: 'billing-worker' },
    { value: 'media-transcoder', label: 'media-transcoder' },
    { value: 'notification-hub', label: 'notification-hub' },
    { value: 'search-indexer', label: 'search-indexer' },
] as const

const REGION_OPTIONS = [
    { value: 'all', label: '전체 리전' },
    { value: 'ap-northeast-2', label: '서울 · ap-northeast-2' },
    { value: 'ap-northeast-1', label: '도쿄 · ap-northeast-1' },
    { value: 'us-east-1', label: '버지니아 · us-east-1' },
] as const

const OWNER_OPTIONS = [
    { value: 'platform', label: '플랫폼팀' },
    { value: 'payments', label: '결제팀' },
    { value: 'growth', label: '그로스팀' },
] as const

const LOCKED_SERVICE = 'api-gateway'

const SIZES = ['sm', 'default', 'lg'] as const

type ComboboxDemoSize = (typeof SIZES)[number]

export const ComboboxDemo: FC = () => {
    const [service, setService] = useState('')
    const [region, setRegion] = useState('all')
    const [ownerBySize, setOwnerBySize] = useState<Record<ComboboxDemoSize, string>>({ sm: '', default: 'platform', lg: '' })

    return (
        <div className='grid max-w-4xl gap-x-8 gap-y-5 lg:grid-cols-2'>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>기본 · 같은 행 버튼</p>
                <div className='flex flex-wrap items-center gap-2'>
                    <Combobox
                        options={SERVICE_OPTIONS}
                        value={service}
                        onChange={setService}
                        placeholder='서비스 선택'
                        searchPlaceholder='서비스 이름 검색'
                        ariaLabel='배포할 서비스'
                    />
                    <Button disabled={service === ''}>
                        <Rocket />
                        배포
                    </Button>
                </div>
                <p className='text-xs text-muted-foreground'>
                    {service === '' ? '배포할 서비스를 선택하세요.' : <span className='font-mono text-foreground'>{service}</span>}
                </p>
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>비활성</p>
                <Combobox options={SERVICE_OPTIONS} value={LOCKED_SERVICE} onChange={() => undefined} ariaLabel='프로덕션 고정 서비스' disabled />
                <p className='text-xs text-muted-foreground'>배포 잠금 중에는 서비스를 바꿀 수 없습니다.</p>
            </section>
            <section className='flex min-w-0 flex-col gap-2 lg:col-span-2'>
                <p className='text-2xs font-medium text-muted-foreground'>크기</p>
                <div className='flex flex-wrap items-center gap-2'>
                    {SIZES.map((size) => (
                        <Combobox
                            key={size}
                            size={size}
                            options={OWNER_OPTIONS}
                            value={ownerBySize[size]}
                            onChange={(nextOwner) => setOwnerBySize((previous) => ({ ...previous, [size]: nextOwner }))}
                            placeholder='담당 팀'
                            searchPlaceholder='팀 이름 검색'
                            ariaLabel={`담당 팀 · ${size}`}
                            className='w-36'
                        />
                    ))}
                </div>
            </section>
            <section className='flex min-w-0 flex-col gap-2 lg:col-span-2'>
                <p className='text-2xs font-medium text-muted-foreground'>바 안 셀 · 한쪽 선만</p>
                <div className='flex h-10 items-stretch border border-border bg-card'>
                    <span className='flex min-w-0 flex-1 items-center truncate px-3 text-xs font-semibold text-foreground'>배포 기록</span>
                    <Combobox
                        size='bar'
                        options={REGION_OPTIONS}
                        value={region}
                        onChange={setRegion}
                        placeholder='리전 필터'
                        searchPlaceholder='리전 검색'
                        ariaLabel='리전 필터'
                        className='w-44 shrink-0 border-s border-border'
                    />
                </div>
            </section>
        </div>
    )
}
