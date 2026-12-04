'use client'

import { useState, type FC } from 'react'
import { toast } from 'sonner'
import { Button } from '@shared/ui/button'
import { Checkbox } from '@shared/ui/checkbox'
import { Field, FieldDescription, FieldError } from '@shared/ui/field'
import { InputOtp } from '@shared/ui/input-otp'
import { Label } from '@shared/ui/label'
import { Separator } from '@shared/ui/separator'
import { Switch } from '@shared/ui/switch'

const OTP_LENGTH = 6

export const WorkspaceSecurityForm: FC = () => {
    const [otpCode, setOtpCode] = useState('482910')
    const [otpError, setOtpError] = useState<string | null>(null)
    const [isAuditEnabled, setIsAuditEnabled] = useState(true)
    const [shouldNotifyFailure, setShouldNotifyFailure] = useState(true)

    const cleanDigits = otpCode.replace(/\D/g, '')

    const handleVerifySecurity = () => {
        if (cleanDigits.length !== OTP_LENGTH) {
            setOtpError('6자리 숫자를 모두 입력해야 합니다.')
            return
        }

        setOtpError(null)
        toast.success('2단계 인증 코드 및 보안 정책을 확인했습니다.', {
            description: `감사 기록: ${isAuditEnabled ? '활성' : '비활성'} · 실패 알림: ${shouldNotifyFailure ? '활성' : '비활성'}`,
        })
    }

    return (
        <div className='flex flex-col'>
            <div className='px-4 pb-4 sm:px-5'>
                <Field>
                    <Label>인증 코드 확인 (Input OTP)</Label>
                    <div className='flex flex-wrap items-center gap-2'>
                        <InputOtp
                            size='default'
                            value={otpCode}
                            onChange={(next) => {
                                setOtpCode(next)
                                if (otpError) {
                                    setOtpError(null)
                                }
                            }}
                        />
                        <Button type='button' variant='outline' size='default' onClick={handleVerifySecurity}>
                            코드 검증
                        </Button>
                    </div>
                    <FieldDescription>숫자 직접 입력, 중간 자릿수 수정, 6자리 클립보드 붙여넣기를 모두 지원합니다.</FieldDescription>
                    {otpError && <FieldError>{otpError}</FieldError>}
                </Field>
            </div>

            <Separator />

            <div className='flex flex-col gap-3 p-4 sm:p-5'>
                <div className='flex items-center justify-between gap-3'>
                    <div>
                        <p className='text-xs font-medium text-foreground'>모든 쓰기 작업 감사 기록</p>
                        <p className='text-2xs text-muted-foreground'>API 토큰 및 멤버 권한 변경 시 즉시 기록합니다.</p>
                    </div>
                    <Switch checked={isAuditEnabled} onCheckedChange={setIsAuditEnabled} aria-label='모든 쓰기 작업 감사 기록' />
                </div>

                <label className='flex items-center gap-2 text-xs text-foreground'>
                    <Checkbox
                        checked={shouldNotifyFailure}
                        onCheckedChange={(checked: boolean | 'indeterminate') => setShouldNotifyFailure(checked === true)}
                    />
                    <span>배포 실패 시 관리자 이메일 알림 발송</span>
                </label>
            </div>
        </div>
    )
}
