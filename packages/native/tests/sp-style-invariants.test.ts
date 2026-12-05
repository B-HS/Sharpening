import { describe, expect, test } from 'bun:test'
import { SHARPENING_NATIVE_TOKENS } from '../tokens'
import { createSpTheme, SP_RADIUS_MODES, SP_THEME_KEYS, type SpTheme } from '../theme/create-sp-theme'
import { createSpBadgeStyles, SP_BADGE_VARIANTS } from '../styles/create-sp-badge-styles'
import { createSpButtonStyles, SP_BUTTON_SIZES, SP_BUTTON_VARIANTS } from '../styles/create-sp-button-styles'
import { createSpCardStyles } from '../styles/create-sp-card-styles'
import { createSpEmptyStyles } from '../styles/create-sp-empty-styles'
import { createSpInputStyles } from '../styles/create-sp-input-styles'
import { createSpSectionRowStyles } from '../styles/create-sp-section-row-styles'
import { createSpTabsStyles, SP_TABS_VARIANTS } from '../styles/create-sp-tabs-styles'
import { getSpTouchSlop } from '../styles/get-sp-touch-slop'
import { SP_DISABLED_OPACITY } from '../styles/sp-disabled-opacity'
import { collectSpStyleViolations, TEST_HAIRLINE_WIDTH } from './support/collect-sp-style-violations'

const BOOLEANS = [true, false] as const
const VALUE_SAMPLES = [0, '0', 7, '1,204', '설정'] as const
const COUNT_SAMPLES = [0, 3, undefined] as const
const TABULAR_NUMS = 'tabular-nums'
const MIN_TEXT_CONTRAST = 4.5
const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}$/i
const { dimensions } = SHARPENING_NATIVE_TOKENS

const THEMES = SP_THEME_KEYS.flatMap((themeKey) =>
    SP_RADIUS_MODES.map((radiusMode) => createSpTheme({ themeKey, radiusMode, hairlineWidth: TEST_HAIRLINE_WIDTH })),
)

const DEFAULT_THEME = createSpTheme({ themeKey: 'neutralDark', radiusMode: 'micro', hairlineWidth: TEST_HAIRLINE_WIDTH })

const MICRO_THEMES = SP_THEME_KEYS.map((themeKey) => createSpTheme({ themeKey, radiusMode: 'micro', hairlineWidth: TEST_HAIRLINE_WIDTH }))

const toRelativeLuminance = (hex: string) => {
    const [red, green, blue] = [1, 3, 5].map((start) => {
        const channel = Number.parseInt(hex.slice(start, start + 2), 16) / 255
        return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    })
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

const getContrastRatio = (foreground: string, background: string) => {
    const luminances = [toRelativeLuminance(foreground), toRelativeLuminance(background)]
    return (Math.max(...luminances) + 0.05) / (Math.min(...luminances) + 0.05)
}

const createTabsSamples = (theme: SpTheme) =>
    SP_TABS_VARIANTS.flatMap((variant) => {
        const styles = createSpTabsStyles(theme, { variant })
        const triggers = BOOLEANS.flatMap((isActive) =>
            BOOLEANS.flatMap((isLast) => COUNT_SAMPLES.map((count) => styles.createTriggerStyles({ isActive, isLast, count }))),
        )
        return [{ list: styles.list, scroll: styles.scroll, scrollContent: styles.scrollContent }, ...triggers]
    })

const PRIMITIVE_STYLE_SAMPLES = {
    SpButton: (theme: SpTheme) =>
        SP_BUTTON_VARIANTS.flatMap((variant) =>
            SP_BUTTON_SIZES.flatMap((size) => BOOLEANS.map((isDisabled) => createSpButtonStyles(theme, { variant, size, isDisabled }))),
        ),
    SpCard: (theme: SpTheme) => BOOLEANS.flatMap((hasHeader) => BOOLEANS.map((hasContent) => createSpCardStyles(theme, { hasHeader, hasContent }))),
    SpInput: (theme: SpTheme) =>
        BOOLEANS.flatMap((isFocused) =>
            BOOLEANS.flatMap((isInvalid) => BOOLEANS.map((isDisabled) => createSpInputStyles(theme, { isFocused, isInvalid, isDisabled }))),
        ),
    SpBadge: (theme: SpTheme) => SP_BADGE_VARIANTS.flatMap((variant) => VALUE_SAMPLES.map((value) => createSpBadgeStyles(theme, { variant, value }))),
    SpSectionRow: (theme: SpTheme) =>
        BOOLEANS.flatMap((isLast) => [...VALUE_SAMPLES, undefined].map((value) => createSpSectionRowStyles(theme, { isLast, value }))),
    SpTabs: createTabsSamples,
    SpEmpty: (theme: SpTheme) => [createSpEmptyStyles(theme)],
} as const

const collectStyleValues = (value: unknown, key: string): unknown[] => {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return []
    }
    return Object.entries(value).flatMap(([childKey, child]) => (childKey === key ? [child] : collectStyleValues(child, key)))
}

describe('테마 해석', () => {
    test('테마 키 목록이 생성 토큰의 테마 4종과 일치한다', () => {
        expect(new Set(Object.keys(SHARPENING_NATIVE_TOKENS.themes))).toEqual(new Set<string>(SP_THEME_KEYS))
    })

    test('구조 반경은 0 이고 컨트롤 반경은 micro 2, sharp 0 이다', () => {
        const micro = createSpTheme({ themeKey: 'warmLight', radiusMode: 'micro', hairlineWidth: TEST_HAIRLINE_WIDTH })
        const sharp = createSpTheme({ themeKey: 'warmLight', radiusMode: 'sharp', hairlineWidth: TEST_HAIRLINE_WIDTH })

        expect(micro.radius).toEqual({ structure: 0, control: 2 })
        expect(sharp.radius).toEqual({ structure: 0, control: 0 })
    })

    test('테마 키에 해당하는 토큰 색 묶음을 그대로 쓴다', () => {
        SP_THEME_KEYS.forEach((themeKey) => {
            const theme = createSpTheme({ themeKey, radiusMode: 'micro', hairlineWidth: TEST_HAIRLINE_WIDTH })
            expect(theme.colors).toBe(SHARPENING_NATIVE_TOKENS.themes[themeKey])
        })
    })
})

describe('7종 프리미티브 공통 불변식', () => {
    Object.entries(PRIMITIVE_STYLE_SAMPLES).forEach(([name, createSamples]) => {
        test(`${name}: 4개 테마와 2개 반경 모드의 모든 상태에서 선 두께·tabular-nums·굵기·반경·그림자·토큰 색 위반이 없다`, () => {
            const violations = THEMES.flatMap((theme) =>
                createSamples(theme).flatMap((styles, index) =>
                    collectSpStyleViolations(theme, styles, `${name}[${theme.themeKey}/${theme.radiusMode}#${index}]`),
                ),
            )

            expect(violations).toEqual([])
        })

        test(`${name}: 모든 텍스트 스타일이 tabular-nums 를 포함하고 텍스트가 하나 이상 있다`, () => {
            const fontVariants = createSamples(DEFAULT_THEME).flatMap((styles) => collectStyleValues(styles, 'fontVariant'))

            expect(fontVariants.length).toBeGreaterThan(0)
            fontVariants.forEach((fontVariant) => expect(fontVariant).toContain(TABULAR_NUMS))
        })

        test(`${name}: sharp 모드에서는 모든 반경이 0 이다`, () => {
            const sharpTheme = createSpTheme({ themeKey: 'neutralLight', radiusMode: 'sharp', hairlineWidth: TEST_HAIRLINE_WIDTH })
            const radii = createSamples(sharpTheme).flatMap((styles) => collectStyleValues(styles, 'borderRadius'))

            radii.forEach((radius) => expect(radius).toBe(0))
        })
    })

    test('빈 상태를 제외한 6종은 실제로 hairlineWidth 선을 가진다', () => {
        const lineKeys = ['borderWidth', 'borderBottomWidth', 'borderTopWidth', 'borderEndWidth']
        const linedPrimitives = Object.entries(PRIMITIVE_STYLE_SAMPLES).filter(([name]) => name !== 'SpEmpty')

        linedPrimitives.forEach(([, createSamples]) => {
            const widths = createSamples(DEFAULT_THEME).flatMap((styles) => lineKeys.flatMap((key) => collectStyleValues(styles, key)))
            expect(widths).toContain(TEST_HAIRLINE_WIDTH)
        })
    })

    test('검사기는 1 두께 선, 700 굵기, 비토큰 색, 그림자, 4 반경, tabular-nums 누락을 모두 위반으로 잡는다', () => {
        const brokenStyle = { borderWidth: 1, fontWeight: '700', color: 'red', shadowOpacity: 0.2, borderRadius: 4, fontSize: 12 }

        expect(collectSpStyleViolations(DEFAULT_THEME, { brokenStyle }, 'broken')).toHaveLength(6)
    })
})

describe('SpButton', () => {
    test('기본 크기 높이는 컨트롤 토큰 32 이고 모든 크기는 hitSlop 으로 터치 영역 44 를 채운다', () => {
        expect(createSpButtonStyles(DEFAULT_THEME, { variant: 'default', size: 'default', isDisabled: false }).container.height).toBe(32)

        SP_BUTTON_SIZES.forEach((size) => {
            const styles = createSpButtonStyles(DEFAULT_THEME, { variant: 'outline', size, isDisabled: false })
            expect(styles.container.height + styles.hitSlop * 2).toBeGreaterThanOrEqual(dimensions['touch-min'])
        })
    })

    test('아이콘 크기는 정사각형이고 라벨을 숨긴다', () => {
        const styles = createSpButtonStyles(DEFAULT_THEME, { variant: 'ghost', size: 'icon', isDisabled: false })

        expect(styles.isIconOnly).toBe(true)
        expect(styles.container.width).toBe(styles.container.height)
    })

    test('micro 모드의 모든 변형·크기에서 반경은 컨트롤 반경 2 이다', () => {
        MICRO_THEMES.forEach((theme) =>
            SP_BUTTON_VARIANTS.forEach((variant) =>
                SP_BUTTON_SIZES.forEach((size) => {
                    const styles = createSpButtonStyles(theme, { variant, size, isDisabled: false })
                    expect(styles.container.borderRadius).toBe(theme.radius.control)
                }),
            ),
        )
        expect(DEFAULT_THEME.radius.control).toBe(2)
    })

    test('비활성이면 불투명도 0.4, 활성이면 1 이다', () => {
        SP_BUTTON_VARIANTS.forEach((variant) => {
            expect(createSpButtonStyles(DEFAULT_THEME, { variant, size: 'default', isDisabled: true }).container.opacity).toBe(SP_DISABLED_OPACITY)
            expect(createSpButtonStyles(DEFAULT_THEME, { variant, size: 'default', isDisabled: false }).container.opacity).toBe(1)
        })
        expect(SP_DISABLED_OPACITY).toBe(0.4)
    })

    test('눌림 배경은 모든 테마에서 페이지 배경·카드·카드 푸터 표면과 다른 색이다', () => {
        THEMES.forEach((theme) => {
            const surfaces = [
                theme.colors.background,
                theme.colors.card,
                createSpCardStyles(theme, { hasHeader: true, hasContent: true }).footer.backgroundColor,
            ]

            SP_BUTTON_VARIANTS.forEach((variant) => {
                const { pressedContainer } = createSpButtonStyles(theme, { variant, size: 'default', isDisabled: false })
                if (!('backgroundColor' in pressedContainer)) {
                    expect(pressedContainer.opacity).toBeLessThan(1)
                    return
                }
                expect(surfaces).not.toContain(pressedContainer.backgroundColor)
            })
        })
    })

    test('눌림 상태는 탄성 없이 1 만큼만 내려가고 테두리를 진하게 바꾸지 않는다', () => {
        SP_BUTTON_VARIANTS.forEach((variant) => {
            const styles = createSpButtonStyles(DEFAULT_THEME, { variant, size: 'default', isDisabled: false })
            expect(styles.pressedContainer.transform).toEqual([{ translateY: 1 }])
            expect('borderColor' in styles.pressedContainer).toBe(false)
        })
    })
})

describe('SpCard', () => {
    test('외곽 패딩은 0, 반경은 구조 반경 0 이고 영역별 패딩은 inset 이다', () => {
        const styles = createSpCardStyles(DEFAULT_THEME, { hasHeader: true, hasContent: true })

        expect(styles.container.padding).toBe(0)
        expect(styles.container.borderRadius).toBe(0)
        expect(styles.header.padding).toBe(SHARPENING_NATIVE_TOKENS.spacing.inset)
        expect(styles.content.padding).toBe(SHARPENING_NATIVE_TOKENS.spacing.inset)
        expect(styles.footer.padding).toBe(SHARPENING_NATIVE_TOKENS.spacing.inset)
    })

    test('본문 없이 헤더와 푸터만 있으면 구분선을 푸터 하나만 소유해 이중선이 생기지 않는다', () => {
        const styles = createSpCardStyles(DEFAULT_THEME, { hasHeader: true, hasContent: false })

        expect(styles.header.borderBottomWidth).toBe(0)
        expect(styles.footer.borderTopWidth).toBe(TEST_HAIRLINE_WIDTH)
    })

    test('헤더도 본문도 없으면 푸터 상단선을 두지 않아 외곽선과 겹치지 않는다', () => {
        expect(createSpCardStyles(DEFAULT_THEME, { hasHeader: false, hasContent: false }).footer.borderTopWidth).toBe(0)
    })
})

describe('SpInput', () => {
    test('보이는 높이는 32 이고 감싼 터치 영역은 위아래 6 패딩으로 실제 높이 44 를 갖되 음수 여백으로 배치 높이는 32 를 유지한다', () => {
        const { input, touchArea } = createSpInputStyles(DEFAULT_THEME, { isFocused: false, isInvalid: false, isDisabled: false })

        expect(input.height).toBe(32)
        expect(touchArea.paddingVertical).toBe(6)
        expect(touchArea.marginVertical).toBe(-6)
        expect(input.height + touchArea.paddingVertical * 2).toBe(dimensions['touch-min'])
        expect(input.height + touchArea.paddingVertical * 2 + touchArea.marginVertical * 2).toBe(input.height)
    })

    test('micro 모드 반경은 컨트롤 반경 2 이고 비활성이면 불투명도 0.4 이다', () => {
        MICRO_THEMES.forEach((theme) => {
            expect(createSpInputStyles(theme, { isFocused: false, isInvalid: false, isDisabled: false }).input.borderRadius).toBe(
                theme.radius.control,
            )
        })
        expect(createSpInputStyles(DEFAULT_THEME, { isFocused: false, isInvalid: false, isDisabled: true }).input.opacity).toBe(SP_DISABLED_OPACITY)
        expect(createSpInputStyles(DEFAULT_THEME, { isFocused: false, isInvalid: false, isDisabled: false }).input.opacity).toBe(1)
    })

    test('테두리 색은 기본 input, 포커스 ring, 오류 destructive 토큰이고 두께는 바뀌지 않는다', () => {
        const idle = createSpInputStyles(DEFAULT_THEME, { isFocused: false, isInvalid: false, isDisabled: false })
        const focused = createSpInputStyles(DEFAULT_THEME, { isFocused: true, isInvalid: false, isDisabled: false })
        const invalid = createSpInputStyles(DEFAULT_THEME, { isFocused: true, isInvalid: true, isDisabled: false })

        expect(idle.input.borderColor).toBe(DEFAULT_THEME.colors.input)
        expect(focused.input.borderColor).toBe(DEFAULT_THEME.colors.ring)
        expect(invalid.input.borderColor).toBe(DEFAULT_THEME.colors.destructive)
        expect([idle, focused, invalid].map((styles) => styles.input.borderWidth)).toEqual([
            TEST_HAIRLINE_WIDTH,
            TEST_HAIRLINE_WIDTH,
            TEST_HAIRLINE_WIDTH,
        ])
    })
})

describe('SpBadge', () => {
    test('값이 0 이면 라벨이 muted-foreground 이고 0 이 아니면 변형 색을 쓴다', () => {
        expect(createSpBadgeStyles(DEFAULT_THEME, { variant: 'outline', value: 0 }).label.color).toBe(DEFAULT_THEME.colors['muted-foreground'])
        expect(createSpBadgeStyles(DEFAULT_THEME, { variant: 'outline', value: '0' }).label.color).toBe(DEFAULT_THEME.colors['muted-foreground'])
        expect(createSpBadgeStyles(DEFAULT_THEME, { variant: 'outline', value: 12 }).label.color).toBe(DEFAULT_THEME.colors.foreground)
    })

    test('배경이 primary 로 채워진 default 변형은 0 이어도 primary-foreground 를 유지한다', () => {
        THEMES.forEach((theme) => {
            expect(createSpBadgeStyles(theme, { variant: 'default', value: 0 }).label.color).toBe(theme.colors['primary-foreground'])
            expect(createSpBadgeStyles(theme, { variant: 'default', value: '0' }).label.color).toBe(theme.colors['primary-foreground'])
        })
    })

    test('채워진 배경 위의 0 라벨은 모든 테마에서 대비 4.5 이상이다', () => {
        THEMES.forEach((theme) =>
            SP_BADGE_VARIANTS.forEach((variant) => {
                const { container, label } = createSpBadgeStyles(theme, { variant, value: 0 })
                if (container.backgroundColor === 'transparent') {
                    return
                }
                expect([container.backgroundColor, label.color].every((color) => HEX_COLOR_PATTERN.test(color))).toBe(true)
                expect({
                    variant,
                    theme: theme.themeKey,
                    isReadable: getContrastRatio(label.color, container.backgroundColor) >= MIN_TEXT_CONTRAST,
                }).toEqual({
                    variant,
                    theme: theme.themeKey,
                    isReadable: true,
                })
            }),
        )
    })

    test('micro 모드의 모든 변형에서 반경은 컨트롤 반경 2 이다', () => {
        MICRO_THEMES.forEach((theme) =>
            SP_BADGE_VARIANTS.forEach((variant) => {
                expect(createSpBadgeStyles(theme, { variant, value: 1 }).container.borderRadius).toBe(theme.radius.control)
            }),
        )
    })

    test('라벨은 tabular-nums 와 굵기 500 을 쓴다', () => {
        const { label } = createSpBadgeStyles(DEFAULT_THEME, { variant: 'secondary', value: 42 })

        expect(label.fontVariant).toContain(TABULAR_NUMS)
        expect(label.fontWeight).toBe('500')
    })
})

describe('SpSectionRow', () => {
    test('마지막 행은 하단 구분선을 제거하고 나머지 행은 hairline 구분선을 가진다', () => {
        expect(createSpSectionRowStyles(DEFAULT_THEME, { isLast: true, value: undefined }).container.borderBottomWidth).toBe(0)
        expect(createSpSectionRowStyles(DEFAULT_THEME, { isLast: false, value: undefined }).container.borderBottomWidth).toBe(TEST_HAIRLINE_WIDTH)
    })

    test('값 텍스트는 tabular-nums 이고 0 이면 muted-foreground 이다', () => {
        const zero = createSpSectionRowStyles(DEFAULT_THEME, { isLast: false, value: 0 })
        const nonZero = createSpSectionRowStyles(DEFAULT_THEME, { isLast: false, value: 128 })

        expect(zero.value.fontVariant).toContain(TABULAR_NUMS)
        expect(zero.value.color).toBe(DEFAULT_THEME.colors['muted-foreground'])
        expect(nonZero.value.color).toBe(DEFAULT_THEME.colors.foreground)
    })

    test('눌림 배경은 모든 테마에서 행 배경과 다르다', () => {
        THEMES.forEach((theme) => {
            const styles = createSpSectionRowStyles(theme, { isLast: false, value: undefined })
            expect(styles.pressedContainer.backgroundColor).not.toBe(styles.container.backgroundColor)
        })
    })

    test('행 최소 높이는 터치 최소 44 이다', () => {
        expect(createSpSectionRowStyles(DEFAULT_THEME, { isLast: false, value: undefined }).container.minHeight).toBe(dimensions['touch-min'])
    })
})

describe('SpTabs', () => {
    test('탭 스트립은 높이 36, 간격 0, 좌우 패딩 0 이다', () => {
        SP_TABS_VARIANTS.forEach((variant) => {
            const { list } = createSpTabsStyles(DEFAULT_THEME, { variant })
            expect(list.height).toBe(dimensions['nav-item-height'])
            expect(list.gap).toBe(0)
            expect(list.paddingHorizontal).toBe(0)
        })
    })

    test('활성 표시는 높이 hairlineWidth 의 foreground 막대이다', () => {
        const { indicator } = createSpTabsStyles(DEFAULT_THEME, { variant: 'bar' }).createTriggerStyles({
            isActive: true,
            isLast: false,
            count: undefined,
        })

        expect(indicator.height).toBe(TEST_HAIRLINE_WIDTH)
        expect(indicator.backgroundColor).toBe(DEFAULT_THEME.colors.foreground)
    })

    test('bar 는 마지막 탭의 끝 쪽 선을 유지하고 fitted 는 제거한다', () => {
        const bar = createSpTabsStyles(DEFAULT_THEME, { variant: 'bar' }).createTriggerStyles({ isActive: false, isLast: true, count: undefined })
        const fitted = createSpTabsStyles(DEFAULT_THEME, { variant: 'fitted' }).createTriggerStyles({
            isActive: false,
            isLast: true,
            count: undefined,
        })

        expect(bar.trigger.borderEndWidth).toBe(TEST_HAIRLINE_WIDTH)
        expect(fitted.trigger.borderEndWidth).toBe(0)
        expect(fitted.trigger.flex).toBe(1)
    })

    test('카운트는 tabular-nums 이고 0 이면 활성 탭에서도 muted-foreground 이다', () => {
        const styles = createSpTabsStyles(DEFAULT_THEME, { variant: 'bar' })
        const zero = styles.createTriggerStyles({ isActive: true, isLast: false, count: 0 })
        const nonZero = styles.createTriggerStyles({ isActive: true, isLast: false, count: 5 })

        expect(zero.count.fontVariant).toContain(TABULAR_NUMS)
        expect(zero.count.color).toBe(DEFAULT_THEME.colors['muted-foreground'])
        expect(nonZero.count.color).toBe(DEFAULT_THEME.colors.foreground)
    })

    test('활성 탭은 굵기 600 에 card 배경, 비활성 탭은 굵기 500 에 투명 배경이다', () => {
        THEMES.forEach((theme) => {
            const styles = createSpTabsStyles(theme, { variant: 'fitted' })
            const active = styles.createTriggerStyles({ isActive: true, isLast: false, count: undefined })
            const inactive = styles.createTriggerStyles({ isActive: false, isLast: false, count: undefined })

            expect(active.label.fontWeight).toBe('600')
            expect(inactive.label.fontWeight).toBe('500')
            expect(active.trigger.backgroundColor).toBe(theme.colors.card)
            expect(inactive.trigger.backgroundColor).toBe('transparent')
        })
    })

    test('bar 의 스크롤 뷰는 스트립 위아래로 4 씩 넘어가 실제 터치 프레임을 넓히고 내용 패딩 4 로 탭의 보이는 위치를 유지한다', () => {
        const styles = createSpTabsStyles(DEFAULT_THEME, { variant: 'bar' })
        const trigger = styles.createTriggerStyles({ isActive: false, isLast: false, count: undefined })

        expect(styles.scroll.marginVertical).toBe(-4)
        expect(styles.scrollContent.paddingVertical).toBe(4)
        expect(styles.list.height - styles.scroll.marginVertical * 2).toBe(dimensions['touch-min'])
        expect(trigger.hitSlop).toEqual({ top: styles.scrollContent.paddingVertical, bottom: styles.scrollContent.paddingVertical })
    })

    test('fitted 탭은 세로 hitSlop 4 로 스트립 밖 터치를 받는다', () => {
        const trigger = createSpTabsStyles(DEFAULT_THEME, { variant: 'fitted' }).createTriggerStyles({
            isActive: false,
            isLast: false,
            count: undefined,
        })

        expect(trigger.hitSlop).toEqual({ top: getSpTouchSlop(dimensions['nav-item-height']), bottom: getSpTouchSlop(dimensions['nav-item-height']) })
        expect(trigger.hitSlop.top).toBe(4)
    })

    test('비활성 탭의 눌림 배경은 모든 테마에서 스트립 배경과 다르다', () => {
        THEMES.forEach((theme) =>
            SP_TABS_VARIANTS.forEach((variant) => {
                const styles = createSpTabsStyles(theme, { variant })
                const { pressedTrigger } = styles.createTriggerStyles({ isActive: false, isLast: false, count: undefined })

                const pressedBackground = 'backgroundColor' in pressedTrigger ? pressedTrigger.backgroundColor : undefined

                expect(pressedBackground).toBeDefined()
                expect(pressedBackground).not.toBe(styles.list.backgroundColor)
            }),
        )
    })
})

describe('SpEmpty', () => {
    test('카드 면 위에 제목 600, 설명 muted-foreground 로 구성된다', () => {
        const styles = createSpEmptyStyles(DEFAULT_THEME)

        expect(styles.container.backgroundColor).toBe(DEFAULT_THEME.colors.card)
        expect(styles.title.fontWeight).toBe('600')
        expect(styles.description.color).toBe(DEFAULT_THEME.colors['muted-foreground'])
    })
})
