import { describe, expect, test } from 'bun:test'
import { findFixedLabels } from './lib/fixed-labels'
import { hasDisallowedCodeComment, verifySharpeningSystem } from './verify-system'

const findTexts = (source: string) => findFixedLabels(source, 'sample.tsx').map(({ text }) => text)

describe('시스템 정합성 검증 게이트', () => {
    test('문자열 리터럴 내부 패턴과 영어 JSDoc은 허용하고 일반 주석은 정확히 차단한다', () => {
        expect(hasDisallowedCodeComment("const accept = 'image/*'")).toBe(false)
        expect(hasDisallowedCodeComment('const url = "https://sharpening.dev/docs"')).toBe(false)
        expect(hasDisallowedCodeComment('/**\n * Public API doc.\n */\nexport const run = () => 1')).toBe(false)
        expect(hasDisallowedCodeComment('const x = 1 // 설명 주석')).toBe(true)
        expect(hasDisallowedCodeComment('const x = /* 블록 주석 */ 1')).toBe(true)
        expect(hasDisallowedCodeComment('<div>{/* JSX 주석 */}</div>')).toBe(true)
    })

    test('전체 저장소가 81종 커버리지·디자인·RSC·FSD·문서 불변식을 위반 0건으로 통과한다', async () => {
        const summary = await verifySharpeningSystem()

        expect(summary.totalComponents).toBe(81)
        expect(summary.errors).toEqual([])
    })
})

describe('고정 문구 검사', () => {
    test('화면 글자 · 접근성 이름 · 토스트 문구를 언어와 상관없이 줄 번호와 함께 찾는다', () => {
        const source = [
            'export const Sample: FC = () => {',
            "    const handleSave = () => toast.success('Saved')",
            '    return (',
            "        <section title='Panel' aria-roledescription='slide'>",
            "            <button aria-label='닫기' onClick={handleSave} />",
            '            <span>',
            '                Load more',
            '            </span>',
            "            <Empty title='없음' description={'Nothing here'} />",
            '        </section>',
            '    )',
            '}',
        ].join('\n')

        expect(findFixedLabels(source, 'sample.tsx')).toEqual([
            { text: "'Saved'", line: 2 },
            { text: "'Panel'", line: 4 },
            { text: "'slide'", line: 4 },
            { text: "'닫기'", line: 5 },
            { text: 'Load more', line: 7 },
            { text: "'없음'", line: 9 },
            { text: "'Nothing here'", line: 9 },
        ])
    })

    test('조건식 · 템플릿 · 상수 · 목록을 거쳐 보이는 문구도 찾는다', () => {
        expect(findTexts("const A: FC = () => <b aria-label={isOpen ? 'Collapse' : 'Expand'} />")).toEqual(["'Collapse'", "'Expand'"])
        expect(findTexts('const A: FC = () => <b aria-label={`Remove ${name}`} />')).toEqual(['`Remove ${name}`'])
        expect(findTexts("const A: FC = () => <b>{isEmpty && 'Empty'}</b>")).toEqual(["'Empty'"])
        expect(findTexts("const CLOSE = 'Close'\nconst A: FC = () => <b aria-label={CLOSE} />")).toEqual(["'Close'"])
        expect(findTexts("const TEXT = { a: 'Open', b: 'Unused' } as const\nconst A: FC = () => <b>{TEXT.a}</b>")).toEqual(["'Open'"])
        expect(findTexts("const TABS = [{ id: 'write', label: 'Write' }]")).toEqual(["'Write'"])
        expect(
            findTexts("const A: FC = () => { const label = 'Open'; return <b /> }\nconst B: FC<Props> = ({ label }) => <b aria-label={label} />"),
        ).toEqual([])
        expect(findTexts("const DAYS = ['일', '월'] as const")).toEqual(["'일'", "'월'"])
        expect(findTexts("const A: FC = () => <b aria-label={formatLabel('Remove {name}', { name })} />")).toEqual(["'Remove {name}'"])
        expect(findTexts("const A: FC = () => <b>{formatLabelParts('{count} lines', { count })}</b>")).toEqual(["'{count} lines'"])
    })

    test('쓰는 쪽이 바꿀 수 있는 기본값 자리의 문구는 허용한다', () => {
        expect(findTexts("const DEFAULT_LABELS: SharpeningLabels['dialog'] = { close: '닫기' }")).toEqual([])
        expect(findTexts("const LABELS: SharpeningLabels['carousel'] = { ariaLabel: '캐러셀', nextSlide: 'Next slide' }")).toEqual([])
        expect(findTexts("const Spinner: FC<Props> = ({ label = '불러오는 중' }) => <i aria-label={label} />")).toEqual([])
        expect(findTexts("const Links: FC<Props> = ({ ...props }) => <nav aria-label='링크 모음' {...props} />")).toEqual([])
        expect(findTexts("const Links: FC<Props> = (props) => <nav aria-label='링크 모음' {...props} />")).toEqual([])
        expect(
            findTexts("const Links: FC<Props> = (props) => { const { id, ...rest } = props; return <nav title='링크 모음' {...rest} /> }"),
        ).toEqual([])
        expect(findTexts("const A: FC<Props> = ({ labels }) => <b aria-label={useLabels('dialog', DEFAULT_LABELS, labels).close} />")).toEqual([])
    })

    test('기본값처럼 보여도 쓰는 쪽이 바꿀 수 없는 문구는 찾는다', () => {
        expect(findTexts("const Links: FC<Props> = ({ ...props }) => <nav {...props} aria-label='링크 모음' />")).toEqual(["'링크 모음'"])
        expect(findTexts("const A: FC<Props> = ({ brand }) => <b>{brand ?? '메뉴'}</b>")).toEqual(["'메뉴'"])
        expect(findTexts("const A: FC<Props> = ({ images }) => images.map(({ alt = '이미지' }) => <img alt={alt} />)")).toEqual(["'이미지'"])
        expect(
            findTexts(
                "const DEFAULT_LABELS: SharpeningLabels['dialog'] = { close: '닫기' }\nconst A: FC = () => <b aria-label={DEFAULT_LABELS.close} />",
            ),
        ).toEqual(["'닫기'"])
    })

    test('구조 분해로 이미 꺼낸 속성은 뒤에 {...props} 가 와도 찾는다', () => {
        expect(findTexts("const A: FC<Props> = ({ title, ...props }) => <X title='패널 제목' {...props} />")).toEqual(["'패널 제목'"])
        expect(findTexts("const A: FC<Props> = ({ title, ...props }) => <X title={title ?? 'Panel'} {...props} />")).toEqual(["'Panel'"])
        expect(findTexts("const A: FC<Props> = ({ 'aria-label': ariaLabel, ...props }) => <X aria-label='패널' {...props} />")).toEqual(["'패널'"])
        expect(findTexts("const A: FC<Props> = (props) => { const { title, ...rest } = props; return <X title='패널' {...rest} /> }")).toEqual([
            "'패널'",
        ])
        expect(findTexts("const A: FC<Props> = ({ items }) => items.map(({ id, ...item }) => <X title='항목' {...item} />)")).toEqual(["'항목'"])
    })

    test('속성값 객체 안의 문구는 뒤에 {...props} 가 와도 찾는다', () => {
        expect(
            findTexts(
                "const Toaster: FC<Props> = ({ toastOptions, ...props }) => <X toastOptions={{ closeButtonAriaLabel: 'Close toast', ...toastOptions }} {...props} />",
            ),
        ).toEqual(["'Close toast'"])
        expect(findTexts("const Toaster: FC<Props> = (props) => <X toastOptions={{ closeButtonAriaLabel: '토스트 닫기' }} {...props} />")).toEqual([
            "'토스트 닫기'",
        ])
    })

    test('다른 파일에서 가져온 기본 문구를 바로 읽으면 찾는다', () => {
        const findImported = (component: string) =>
            findTexts(`import { PAGINATION_LABELS } from '../internal/pagination-labels'\nconst A: FC<Props> = ${component}`)

        expect(findImported('() => <b aria-label={PAGINATION_LABELS.firstPage}>{PAGINATION_LABELS.next}</b>')).toEqual([
            'PAGINATION_LABELS.firstPage',
            'PAGINATION_LABELS.next',
        ])
        expect(findImported('() => <b aria-label={formatLabel(PAGINATION_LABELS.navigation, { count })} />')).toEqual([
            'PAGINATION_LABELS.navigation',
        ])
        expect(findImported('() => { const text = PAGINATION_LABELS; return <b>{text.next}</b> }')).toEqual(['text.next'])
        expect(findImported('({ ...props }) => <nav aria-label={PAGINATION_LABELS.navigation} {...props} />')).toEqual([])
        expect(findImported('({ labels }) => <b>{resolveLabels(PAGINATION_LABELS, labels).next}</b>')).toEqual([])
        expect(
            findImported("({ labels }) => { const text = useLabels('pagination', PAGINATION_LABELS, labels); return <b>{text.next}</b> }"),
        ).toEqual([])
    })

    test('개발자용 오류 문구 · 클래스 이름 · 언어와 무관한 표식은 허용한다', () => {
        expect(findTexts("if (!context) throw new Error('Sidebar 안에서만 쓸 수 있습니다')")).toEqual([])
        expect(findTexts("console.warn('Command 항목의 id 가 겹칩니다')")).toEqual([])
        expect(findTexts("const OPTIONS = { classNames: { title: 'text-xs font-semibold', description: 'text-2xs' } }")).toEqual([])
        expect(findTexts("const A: FC = () => <b className='flex' data-slot='kbd' type='button'>ESC</b>")).toEqual([])
        expect(findTexts('const A: FC = () => <b>({total}ms) 1 / 3 &quot;</b>')).toEqual([])
        expect(findTexts('const HANGUL_PATTERN = /[가-힣]/')).toEqual([])
    })
})
