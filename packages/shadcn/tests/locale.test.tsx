import { describe, expect, test } from 'bun:test'
import type { FC } from 'react'
import type { SharpeningLabels } from '../lib/labels'
import { LocaleProvider, useLabels, useSharpeningLocale } from '../lib/locale'
import { ENGLISH_LABELS } from './support/english-labels'
import { findHangulLabels, readRenderedLabels, useDomEnvironment } from './support/rendered-labels'

const DEFAULTS: SharpeningLabels['combobox'] = {
    placeholder: '항목 선택',
    searchPlaceholder: '검색...',
    emptyMessage: '일치하는 항목이 없습니다.',
}

type LabelProbeProps = {
    placeholder?: string
    labels?: Partial<SharpeningLabels['combobox']>
}

const LabelProbe: FC<LabelProbeProps> = ({ placeholder, labels }) => {
    const locale = useSharpeningLocale()
    const text = useLabels('combobox', DEFAULTS, labels, { placeholder })

    return (
        <p>
            <span>{locale}</span>
            <input placeholder={text.placeholder} aria-label={text.searchPlaceholder} />
            <span>{text.emptyMessage}</span>
        </p>
    )
}

useDomEnvironment()

describe('LocaleProvider', () => {
    test('두지 않으면 한국어와 기본 문구를 쓴다', async () => {
        const { labels, hasLeakedLabels } = await readRenderedLabels(<LabelProbe />)

        expect(labels).toEqual(['검색...', '항목 선택', 'ko', '일치하는 항목이 없습니다.'])
        expect(hasLeakedLabels).toBe(false)
    })

    test('넘긴 언어와 문구를 아래 컴포넌트가 읽는다', async () => {
        const { labels } = await readRenderedLabels(
            <LocaleProvider locale='en' labels={ENGLISH_LABELS}>
                <LabelProbe />
            </LocaleProvider>,
        )

        expect(labels).toEqual(['Search...', 'Select an item', 'en', 'No matching items.'])
        expect(findHangulLabels(labels)).toEqual([])
    })

    test('다른 묶음의 문구는 섞이지 않는다', async () => {
        const { labels } = await readRenderedLabels(
            <LocaleProvider labels={{ command: { placeholder: 'Search commands' } }}>
                <LabelProbe />
            </LocaleProvider>,
        )

        expect(labels).toEqual(['검색...', '항목 선택', 'ko', '일치하는 항목이 없습니다.'])
    })

    test('겹쳐 두면 안쪽에서 넘긴 것만 바뀐다', async () => {
        const { labels } = await readRenderedLabels(
            <LocaleProvider locale='en' labels={ENGLISH_LABELS}>
                <LocaleProvider labels={{ combobox: { placeholder: 'Pick one', emptyMessage: undefined } }}>
                    <LabelProbe />
                </LocaleProvider>
                <LocaleProvider locale='ja'>
                    <LabelProbe />
                </LocaleProvider>
            </LocaleProvider>,
        )

        expect(labels).toEqual(['Search...', 'Pick one', 'Search...', 'Select an item', 'en', 'No matching items.', 'ja', 'No matching items.'])
    })

    test('labels 는 provider 보다, 이미 있던 속성은 labels 보다 강하다', async () => {
        const { labels } = await readRenderedLabels(
            <LocaleProvider locale='en' labels={ENGLISH_LABELS}>
                <LabelProbe placeholder='From prop' labels={{ placeholder: 'From labels', emptyMessage: 'Nothing here' }} />
            </LocaleProvider>,
        )

        expect(labels).toEqual(['Search...', 'From prop', 'en', 'Nothing here'])
    })
})
