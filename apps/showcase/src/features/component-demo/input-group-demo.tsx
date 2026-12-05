import type { FC } from 'react'
import { Globe, KeyRound, Search } from 'lucide-react'
import { Button } from '@shared/ui/button'
import { Field, FieldError, FieldLabel } from '@shared/ui/field'
import { Input } from '@shared/ui/input'
import { InputGroup, InputGroupAddon } from '@shared/ui/input-group'

const SUBDOMAIN = 'docs'

const MASKED_API_KEY = 'sk_live_••••••••3f9a'

const SEARCH_RESULT_COUNT = 12

const EMPTY_RESULT_COUNT = 0

const INVALID_DOMAIN = 'docs_example.com'

export const InputGroupDemo: FC = () => (
    <div className='grid max-w-4xl gap-5 lg:grid-cols-2'>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>앞 · 뒤 문구 애드온</p>
            <Field>
                <FieldLabel htmlFor='input-group-demo-subdomain'>문서 사이트 주소</FieldLabel>
                <InputGroup>
                    <InputGroupAddon>https://</InputGroupAddon>
                    <Input id='input-group-demo-subdomain' defaultValue={SUBDOMAIN} autoComplete='off' />
                    <InputGroupAddon>.sharpening.app</InputGroupAddon>
                </InputGroup>
            </Field>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>아이콘 · 아이콘과 문구</p>
            <Field>
                <FieldLabel htmlFor='input-group-demo-api-key'>배포 API 키</FieldLabel>
                <InputGroup>
                    <InputGroupAddon>
                        <KeyRound aria-hidden='true' />
                        API 키
                    </InputGroupAddon>
                    <Input id='input-group-demo-api-key' defaultValue={MASKED_API_KEY} readOnly className='font-mono' />
                </InputGroup>
            </Field>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>검색 · 결과 개수</p>
            <Field>
                <FieldLabel htmlFor='input-group-demo-deploy-search'>배포 기록 검색</FieldLabel>
                <InputGroup>
                    <InputGroupAddon>
                        <Search aria-hidden='true' />
                    </InputGroupAddon>
                    <Input id='input-group-demo-deploy-search' type='search' defaultValue='hotfix' />
                    <InputGroupAddon className='tabular-nums'>
                        <span>
                            <span className='text-foreground'>{SEARCH_RESULT_COUNT}</span>건
                        </span>
                    </InputGroupAddon>
                </InputGroup>
                <InputGroup>
                    <InputGroupAddon>
                        <Search aria-hidden='true' />
                    </InputGroupAddon>
                    <Input type='search' aria-label='감사 로그 검색' defaultValue='rollback' />
                    <InputGroupAddon className='tabular-nums'>
                        <span>{EMPTY_RESULT_COUNT}건</span>
                    </InputGroupAddon>
                </InputGroup>
            </Field>
        </section>
        <section className='flex min-w-0 flex-col gap-2'>
            <p className='text-2xs font-medium text-muted-foreground'>같은 행 버튼 · 오류</p>
            <Field>
                <FieldLabel htmlFor='input-group-demo-domain' data-invalid>
                    사용자 도메인 연결
                </FieldLabel>
                <div className='flex gap-2'>
                    <InputGroup className='min-w-0 flex-1'>
                        <InputGroupAddon>
                            <Globe aria-hidden='true' />
                        </InputGroupAddon>
                        <Input
                            id='input-group-demo-domain'
                            defaultValue={INVALID_DOMAIN}
                            autoComplete='off'
                            aria-invalid
                            aria-describedby='input-group-demo-domain-error'
                        />
                    </InputGroup>
                    <Button>연결</Button>
                </div>
                <FieldError id='input-group-demo-domain-error'>도메인에는 밑줄(_)을 쓸 수 없습니다.</FieldError>
            </Field>
        </section>
    </div>
)
