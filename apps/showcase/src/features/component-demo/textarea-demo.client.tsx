'use client'

import { useState, type FC } from 'react'
import { Button } from '@shared/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@shared/ui/field'
import { Textarea } from '@shared/ui/textarea'

const RELEASE_NOTE_MAX_LENGTH = 200

const ARCHIVED_NOTE = '2026년 11월 배포 회고는 보관되었습니다. 수정하려면 문서 관리자에게 보관 해제를 요청하세요.'

const ROLLBACK_REASON_MIN_LENGTH = 20

const ROLLBACK_REASON = '응답 지연'

export const TextareaDemo: FC = () => {
    const [releaseNote, setReleaseNote] = useState('')

    return (
        <div className='grid max-w-4xl gap-5 lg:grid-cols-2'>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>기본 · 글자 수</p>
                <Field>
                    <FieldLabel htmlFor='textarea-demo-release-note'>릴리스 노트</FieldLabel>
                    <Textarea
                        id='textarea-demo-release-note'
                        value={releaseNote}
                        onChange={(event) => setReleaseNote(event.target.value)}
                        maxLength={RELEASE_NOTE_MAX_LENGTH}
                        placeholder='이번 배포에서 바뀐 점을 사용자 관점으로 적어 주세요.'
                    />
                    <div className='flex items-center justify-between gap-3'>
                        <FieldDescription>변경 로그와 배포 알림 메일에 함께 실립니다.</FieldDescription>
                        <span className='shrink-0 text-2xs tabular-nums'>
                            <span className={releaseNote.length === 0 ? 'text-muted-foreground' : 'text-foreground'}>{releaseNote.length}</span>
                            <span className='text-muted-foreground'>/{RELEASE_NOTE_MAX_LENGTH}</span>
                        </span>
                    </div>
                </Field>
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>아래 행 동작</p>
                <Field>
                    <FieldLabel htmlFor='textarea-demo-review'>리뷰 코멘트</FieldLabel>
                    <Textarea id='textarea-demo-review' rows={3} placeholder='변경 사항에 대한 의견을 남겨 주세요.' />
                    <div className='flex flex-wrap justify-end gap-2'>
                        <Button variant='ghost' size='sm'>
                            취소
                        </Button>
                        <Button size='sm'>코멘트 남기기</Button>
                    </div>
                </Field>
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>비활성</p>
                <Field>
                    <FieldLabel htmlFor='textarea-demo-archived'>회고 메모</FieldLabel>
                    <Textarea id='textarea-demo-archived' defaultValue={ARCHIVED_NOTE} disabled />
                </Field>
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>오류</p>
                <Field>
                    <FieldLabel htmlFor='textarea-demo-rollback' data-invalid>
                        롤백 사유
                    </FieldLabel>
                    <Textarea
                        id='textarea-demo-rollback'
                        defaultValue={ROLLBACK_REASON}
                        aria-invalid
                        aria-describedby='textarea-demo-rollback-error'
                    />
                    <FieldError id='textarea-demo-rollback-error'>사유는 {ROLLBACK_REASON_MIN_LENGTH}자 이상 적어 주세요.</FieldError>
                </Field>
            </section>
        </div>
    )
}
