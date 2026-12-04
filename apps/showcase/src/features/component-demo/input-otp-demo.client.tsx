'use client'

import { useState, type FC } from 'react'
import { toast } from 'sonner'
import { Button } from '@shared/ui/button'
import { Field, FieldDescription, FieldError } from '@shared/ui/field'
import { InputOtp } from '@shared/ui/input-otp'

const OTP_LENGTH = 6

const PIN_LENGTH = 4

const LOCKED_PIN = '7351'

const SIZES = ['sm', 'default', 'lg'] as const

type OtpSize = (typeof SIZES)[number]

const INITIAL_SIZE_CODES: Record<OtpSize, string> = { sm: '', default: '', lg: '' }

export const InputOtpDemo: FC = () => {
    const [code, setCode] = useState('')
    const [errorMessage, setErrorMessage] = useState<string | null>(null)
    const [sizeCodes, setSizeCodes] = useState(INITIAL_SIZE_CODES)

    const handleCodeChange = (next: string) => {
        setCode(next)
        setErrorMessage(null)
    }

    const handleVerify = () => {
        if (code.replace(/\D/g, '').length !== OTP_LENGTH) {
            setErrorMessage(`${OTP_LENGTH}자리 숫자를 모두 입력해야 합니다.`)
            return
        }

        toast.success('2단계 인증 코드를 확인했습니다.')
        setCode('')
    }

    return (
        <div className='flex flex-col gap-5'>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>기본 · 같은 행 버튼 · 오류</p>
                <Field>
                    <div className='flex flex-wrap items-center gap-2'>
                        <InputOtp length={OTP_LENGTH} value={code} onChange={handleCodeChange} ariaLabel='2단계 인증 코드' />
                        <Button variant='outline' onClick={handleVerify}>
                            코드 확인
                        </Button>
                    </div>
                    <FieldDescription>인증 앱에 표시된 6자리 숫자를 입력하거나 붙여 넣습니다.</FieldDescription>
                    <FieldError>{errorMessage}</FieldError>
                </Field>
            </section>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>크기</p>
                <div className='flex flex-col gap-2'>
                    {SIZES.map((size) => (
                        <div key={size} className='flex flex-wrap items-center gap-3'>
                            <span className='w-12 text-2xs text-muted-foreground'>{size}</span>
                            <InputOtp
                                size={size}
                                length={OTP_LENGTH}
                                value={sizeCodes[size]}
                                onChange={(next) => setSizeCodes((previous) => ({ ...previous, [size]: next }))}
                                ariaLabel={`${size} 크기 인증 코드`}
                            />
                        </div>
                    ))}
                </div>
            </section>
            <section className='flex flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>4자리 · 비활성</p>
                <div className='flex flex-wrap items-center gap-3'>
                    <InputOtp length={PIN_LENGTH} value={LOCKED_PIN} onChange={() => undefined} disabled ariaLabel='결제 승인 PIN' />
                    <span className='text-2xs text-muted-foreground'>결제 승인 PIN은 관리자만 바꿀 수 있습니다.</span>
                </div>
            </section>
        </div>
    )
}
