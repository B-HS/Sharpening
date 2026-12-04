'use client'

import { useState, type FC } from 'react'
import { Bubble } from '@shared/ui/bubble'
import { Questionnaire } from '@shared/ui/questionnaire'

const STRATEGY_OPTIONS = [
    { value: 'canary', label: '카나리 배포', hint: '권장' },
    { value: 'rolling', label: '롤링 업데이트', hint: '무중단' },
    { value: 'blue-green', label: '블루/그린 전환', hint: '비용 2배' },
    { value: 'recreate', label: '전체 재시작', hint: '중단 발생' },
] as const

const REGION_OPTIONS = [
    { value: 'ap-northeast-2', label: '서울' },
    { value: 'us-east-1', label: '버지니아' },
    { value: 'eu-west-1', label: '아일랜드' },
    { value: 'ap-southeast-1', label: '싱가포르' },
] as const

const DEFAULT_STRATEGY = 'canary'

const DEFAULT_REGION = 'ap-northeast-2'

export const QuestionnaireDemo: FC = () => {
    const [strategy, setStrategy] = useState<string>(DEFAULT_STRATEGY)
    const [region, setRegion] = useState<string>(DEFAULT_REGION)

    return (
        <div className='flex max-w-2xl min-w-0 flex-col gap-5'>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>hint 가 있는 선택지</p>
                <Questionnaire question='배포 방식을 선택하세요' options={STRATEGY_OPTIONS} value={strategy} onChange={setStrategy} />
                <p className='text-xs text-muted-foreground'>
                    선택 <span className='font-mono text-foreground'>{strategy}</span>
                </p>
            </section>
            <section className='flex min-w-0 flex-col gap-2'>
                <p className='text-2xs font-medium text-muted-foreground'>Bubble 안 합성 · hint 없음</p>
                <Bubble roleVariant='assistant'>
                    <Questionnaire
                        question='배포할 리전을 선택하세요'
                        options={REGION_OPTIONS}
                        value={region}
                        onChange={setRegion}
                        className='border-0 p-0'
                    />
                </Bubble>
            </section>
        </div>
    )
}
