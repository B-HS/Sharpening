# React Native / Expo 어댑터 가이드

React Native 및 Expo 환경에서는 웹 CSS 대신 `packages/native/tokens.ts`의 `SHARPENING_NATIVE_TOKENS`를 단일 진실 소스로 사용합니다. 이 모듈은 브라우저·Node 전역 객체에 의존하지 않아 Metro 번들러와 Expo Web SSR 모두에서 안전합니다.

## 1. 토큰 임포트 및 테마 선택

```tsx
import { StyleSheet } from 'react-native'
import { SHARPENING_NATIVE_TOKENS, type SharpeningNativeThemeKey } from '@sharpening/native/tokens'

const themeKey: SharpeningNativeThemeKey = 'neutralDark'
const colors = SHARPENING_NATIVE_TOKENS.themes[themeKey]
```

## 1-1. 패키징과 설치

`@sharpening/native`는 MIT 라이선스의 공개 패키지로 npm 에 게시하기로 했고(`docs/acknowledge/2026-12-06-sharpening-rename-and-npm-publish.md`), 게시는 버전 태그를 푸시하면 GitHub Actions 가 합니다(`docs/memory/npm-publishing.md`). 게시 여부는 `bun info @sharpening/native version`으로 확인합니다. 버전이 출력되면 게시된 상태이고 `404 Not Found`가 출력되고 종료 코드가 `1`이면 첫 게시 전입니다.

앱에서 npm 으로 설치합니다. 2026-12-19 에 게시됐고, `0.3.0`을 빈 폴더에 `bun add`로 설치해 Node 에서 `@sharpening/native/tokens`를 import 하는 것까지 확인했습니다. Expo 앱에 설치해 보지는 않았습니다.

```bash
bun add @sharpening/native
```

첫 게시 전에는 모노레포 워크스페이스나 `bun pm pack` tarball로 설치합니다. 아래 명령의 첫 두 줄은 저장소 루트에서 실행하고, `pack`은 `--cwd`로 패키지 디렉터리에서 돌립니다(루트에서 `--cwd` 없이 실행하면 루트 패키지 `sharpening` 전체가 묶입니다). `<출력 디렉터리>`는 절대 경로로 적습니다.

```bash
bun run --filter @sharpening/native build
bun pm pack --cwd packages/native --destination <출력 디렉터리>
cd <소비 앱 디렉터리> && bun add <출력 디렉터리>/sharpening-native-1.1.0.tgz
```

- 빌드는 `tsc -p tsconfig.build.json`으로 `dist/`에 ESM(`.js`, JSX는 `react-jsx`로 컴파일)과 `.d.ts`를 내보낸 뒤 `packages/native/scripts/build-dist.ts`가 `scripts/lib/module-specifiers.ts`의 `fixDistImports`로 상대 import에 `.js` 확장자를 붙입니다. 테스트와 빌드 스크립트는 `dist/`에 포함되지 않습니다. 빌드 스크립트가 매번 `dist/`를 지우고 다시 생성하므로 이전 빌드 파일은 남지 않습니다.
- `react` `^19.0.0`과 `react-native` `>=0.79.0`은 `peerDependencies`입니다. Metro 패키지 `exports` 지원이 기본 활성화된 RN 0.79(Metro 0.82)가 하한이며, 검증은 `react-native` 0.88.1에서만 했습니다.
- 진입점은 서브패스 export뿐이고 루트(`.`) 배럴은 없습니다. 파일을 직접 임포트하므로 번들러가 쓰지 않는 컴포넌트를 제거할 수 있고(`sideEffects: false`), 저장소의 배럴 지양 규칙과도 맞습니다.
- `exports`는 `./components/*`, `./theme/*`, `./styles/*`를 `dist/*.d.ts`(types)와 `dist/*.js`(default)로, `./tokens`를 조건과 무관하게 `dist/tokens.js`(types `dist/tokens.d.ts`)로 연결합니다. 따라서 모노레포 워크스페이스로 쓸 때는 먼저 `build`가 필요합니다. npm 과 tarball 로 설치한 패키지에는 `dist/`가 들어 있습니다(`prepack`이 묶기 전에 빌드합니다).
- 해석 조건은 번들러마다 다릅니다. React Native CLI 기본 Metro 설정은 모든 플랫폼에서 `react-native` 조건을, Expo 기본 Metro 설정(`@expo/metro-config` 58.0.25 `unstable_conditionsByPlatform` 기준)은 iOS·Android에서 `react-native`, Expo Web에서 `browser` 조건을 씁니다. `./tokens`는 모든 조건이 같은 `dist/tokens.js`를 가리키므로 플랫폼과 관계없이 앱이 직접 임포트한 토큰과 컴포넌트 내부 토큰이 한 모듈로 묶입니다.
- 타입 해석은 `moduleResolution: bundler`에서 검증했습니다. `./tokens`의 타입은 `dist/tokens.d.ts`에서 읽습니다.
- 검증: `bun test packages/native/tests/package-build.test.ts`가 임시 디렉터리에 빌드해 `exports` 대상 존재, 상대 import 확장자, 외부 의존, `dist` 토큰 모듈 import를 확인합니다.
- tarball 설치 검증: 저장소 루트의 `bun run pack:packages`가 네 패키지의 tarball을 `dist/packages/`에 만들고, `bun run test:consumer`가 그 tarball을 깨끗한 Next.js 앱(`fixtures/consumer-next`)에 설치해 서버 컴포넌트에서 `@sharpening/native/tokens`를 읽어 렌더링한 값을 확인합니다(`docs/adapters/nextjs-shadcn.md` 1-1절). 이 검증은 웹 번들러(webpack) 기준이며 Metro/Expo 번들은 여전히 미검증입니다. `react-native`가 peer라서 bun은 이 웹 소비자에도 `react-native`를 자동 설치합니다.

## 2. 웹 -> React Native 시각 규칙 변환표

| Sharpening 웹 규칙                      | React Native / Expo 변환                                                              | 비고                                |
| --------------------------------------- | ------------------------------------------------------------------------------------- | ----------------------------------- |
| `1px` 헤어라인 테두리 (`border-border`) | `borderWidth: StyleSheet.hairlineWidth`, `borderColor: colors.border`                 | 고해상도 레티나에서도 1px 질감 유지 |
| 구조 반경 `0px` / 컨트롤 반경 `2px`     | `borderRadius: SHARPENING_NATIVE_TOKENS.radius.structure` (0) 또는 `.control` (2)     | `borderRadius >= 4` 금지            |
| 표면 무그림자 (`shadow-none`)           | `elevation: 0`, `shadowOpacity: 0`                                                    | Modal/BottomSheet 오버레이만 예외   |
| 굵기 상한 `600`                         | `fontWeight: SHARPENING_NATIVE_TOKENS.fontWeight.semibold` (`'600'`)                  | `'700'` / `'bold'` 금지             |
| 숫자 고정폭 (`tabular-nums`)            | `...SHARPENING_NATIVE_TOKENS.tabularNumsStyle` (`fontVariant: ['tabular-nums']`)      | 모든 카운트·가격·타이머 필수        |
| 터치 타겟 `44px`                        | `minHeight: SHARPENING_NATIVE_TOKENS.dimensions['touch-min']` (44) 또는 `hitSlop={8}` | 아이콘 버튼 필수                    |
| `gap-px bg-border` 격자                 | 부모 `backgroundColor: colors.border`, `gap: 1` + 자식 `backgroundColor: colors.card` | Flex/Grid 동일 효과                 |

## 3. NativeWind v4 병행 사용 시

NativeWind v4를 사용하는 Expo 프로젝트에서는 `tailwind.config`에 `SHARPENING_NATIVE_TOKENS` 값을 매핑하고, `docs/ai/RULES.md`의 금지 클래스(`rounded-md` 이상, `font-bold` 이상, 카드 `shadow-*`)를 동일하게 차단합니다.

## 4. 프리미티브 컴포넌트 7종 (`@sharpening/native/components/*`)

네이티브 모듈 없이 `react-native` 코어(`View`, `Text`, `Pressable`, `TextInput`, `ScrollView`, `StyleSheet`)만 사용하므로 Expo Go에 별도 네이티브 설정이 필요 없습니다. Expo Web은 Expo의 웹 의존성(`react-dom`, `react-native-web`)이 설치된 프로젝트에서 `react-native-web`이 같은 코어 컴포넌트를 제공한다는 전제이며, 이 저장소에서는 Expo 앱(기기·웹 번들)으로 실행 검증하지 않았습니다. 배럴 파일 없이 컴포넌트마다 경로를 직접 임포트합니다.

```tsx
import { SpThemeProvider } from '@sharpening/native/components/sp-theme-provider'
import { SpButton } from '@sharpening/native/components/sp-button'
import { SpCard } from '@sharpening/native/components/sp-card'
import { SpInput } from '@sharpening/native/components/sp-input'
import { SpBadge } from '@sharpening/native/components/sp-badge'
import { SpSectionRow } from '@sharpening/native/components/sp-section-row'
import { SpTabs } from '@sharpening/native/components/sp-tabs'
import { SpEmpty } from '@sharpening/native/components/sp-empty'
```

| 컴포넌트       | 주요 props                                                                                                                      | 웹 대응물                     | 네이티브 변환 요점                                                                                                                                                                                                                 |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SpButton`     | `label?`, `icon?`, `variant?`(`default`·`outline`·`secondary`·`ghost`·`destructive`·`signal`), `size?`, `disabled?`, `onPress?` | `Button`, `.sp-btn`           | 높이 `control-xs~lg`(24/28/32/36), 기본 32, 컨트롤 반경, 라벨 한 줄, 눌림 시 `translateY 1` 즉시 전환, `hitSlop`으로 44 확보                                                                                                       |
| `SpCard`       | `title?`, `description?`, `action?`, `footer?`, `children?`                                                                     | `Card`, `.sp-card`            | 외곽 패딩 0, 헤더·본문·푸터만 `inset`(12) 패딩, 구분선은 한 영역만 소유, `false`·`null`·빈 문자열 자식은 본문 없음으로 처리                                                                                                        |
| `SpInput`      | `TextInput` props + `isInvalid?`, `editable?`                                                                                   | `Input`                       | 높이 32, 위아래 6씩 넓힌 투명 터치 래퍼(실제 높이 44, 배치 높이 32)가 누르면 입력에 포커스, 테두리 `input` -> 포커스 `ring` -> 오류 `destructive`(두께 불변), `placeholderTextColor`는 `muted-foreground`                          |
| `SpBadge`      | `label`(문자열·숫자), `variant?`(`default`·`secondary`·`outline`·`signal`·`destructive`·`warning`·`success`, 기본 `secondary`)  | `Badge`, `.sp-badge`          | 높이 20, `tabular-nums`, 라벨 한 줄, 값이 `0`이면 `muted-foreground`(`primary`로 채운 `default` 변형은 예외)                                                                                                                       |
| `SpSectionRow` | `title`, `description?`, `value?`, `leading?`, `trailing?`, `isLast?`, `onPress?`                                               | `Item`, `.sp-row`             | 하단 헤어라인, `isLast`이면 제거, 최소 높이 `touch-min`(44), `onPress`가 있을 때만 `button` 역할                                                                                                                                   |
| `SpTabs`       | `items`(`{ value, label, count?, isDisabled? }[]`), `value`, `onValueChange`, `variant?`(`bar`·`fitted`)                        | `Tabs`/`TabsList`, `.sp-tabs` | 높이 36, `gap 0`·좌우 패딩 0 스트립, 활성 표시는 높이 `hairlineWidth` 막대, 라벨 한 줄, 접근성 이름은 라벨과 카운트, 탭 구분선은 논리 방향(`borderEndWidth`)이라 RTL 에서 끝 쪽에 그려짐, `bar`는 가로 스크롤 + 말단 끝 쪽 선 유지 |
| `SpEmpty`      | `title`, `description?`, `icon?`, `action?`                                                                                     | `Empty`, `.sp-empty`          | 카드 면, 제목 600, 설명 `muted-foreground`, 단일 동작                                                                                                                                                                              |

`SpTabs`는 제어 컴포넌트입니다. 상태는 호출부에서 `useState`로 보관합니다.

```tsx
const [tab, setTab] = useState('logs')

<SpTabs
    variant='fitted'
    value={tab}
    onValueChange={setTab}
    items={[
        { value: 'logs', label: '로그', count: 12 },
        { value: 'alerts', label: '알림', count: 0 },
    ]}
/>
```

## 5. 테마 · 반경 모드 전환

웹의 `data-palette` x `data-theme` 조합은 `SHARPENING_NATIVE_TOKENS.themes`의 키(`neutralDark`, `neutralLight`, `warmDark`, `warmLight`)로, `data-radius`(`micro`/`sharp`)는 `radiusMode`로 옮깁니다. 기본값은 웹 기본 프리셋과 같은 `neutralDark` + `micro`입니다.

```tsx
import { useColorScheme } from 'react-native'

const scheme = useColorScheme()

<SpThemeProvider themeKey={scheme === 'light' ? 'neutralLight' : 'neutralDark'} radiusMode='sharp'>
    <App />
</SpThemeProvider>
```

- `SpThemeProvider` 밖에서는 `neutralDark` + `micro`로 동작합니다.
- 프리미티브가 아닌 화면 코드에서 같은 테마 값이 필요하면 `useSpTheme()`(`@sharpening/native/theme/use-sp-theme`)으로 `colors`, `radius`, `hairlineWidth`를 읽습니다.
- `sharp` 모드는 컨트롤 반경만 `0`으로 바꾸며 구조 반경은 항상 `0`입니다.

## 6. 스타일 빌더와 일관성 테스트

컴포넌트는 스타일 값을 직접 적지 않고 `@sharpening/native/styles/create-sp-*-styles`의 순수 함수에 테마를 넘겨 스타일을 받습니다. 빌더는 `react-native` 런타임을 임포트하지 않고 `hairlineWidth`를 테마로 주입받으므로 Bun 테스트 러너에서 그대로 검사할 수 있습니다.

```bash
bun test packages/native
bunx tsc -p packages/native/tsconfig.json --noEmit
```

- `tests/sp-style-invariants.test.ts`: 7종 전부를 테마 4종 x 반경 모드 2종 x 모든 변형·크기·상태로 생성해, 모든 선 두께가 주입한 `hairlineWidth`(또는 이중선 방지용 `0`)인지, 모든 텍스트에 `tabular-nums`가 있는지, 굵기가 `400/500/600`인지, 반경이 `0` 또는 `2`(sharp는 `0`)인지, 그림자·elevation이 없는지, 모든 색이 해당 테마 토큰 또는 `transparent`인지 검사합니다. 숫자 `0`의 `muted-foreground` 전환과 채운 배지 위 `0` 라벨의 대비 4.5 이상, micro 모드 버튼·입력·배지의 컨트롤 반경 2, 비활성 불투명도 0.4, 활성 탭 `card` 배경, 눌림 배경이 뒤 표면(스트립, 카드, 카드 푸터, 페이지 배경, 행)과 다른 색인지, 입력 터치 래퍼와 `bar` 스크롤 뷰의 터치 치수, 컨트롤 높이 32, 카드 외곽 패딩 0, 탭 스트립 간격 0과 활성 막대 두께도 개별 검사합니다.
- `tests/sp-source-invariants.test.ts`: 컴포넌트·스타일 소스에 hex·`rgb()` 색, 그림자·elevation 속성, 스프링 모션이 없는지와 컴포넌트가 스타일 값을 직접 적지 않고 `useSpTheme()`을 쓰는지, 접근성 역할·상태, 버튼·탭의 `hitSlop`, 입력의 포커스 래퍼, 버튼·배지·탭 라벨의 `numberOfLines={1}`, 탭이 `accessibilityLabel`로 카운트를 가리지 않는지 검사합니다.

## 7. 웹과 다른 결정

- **모션**: 상태 전환(눌림, 탭 활성, 포커스)은 애니메이션 없이 즉시 바뀝니다. 탄성(spring)·`LayoutAnimation`을 쓰지 않습니다.
- **반투명 혼합 색**: 웹의 `bg-destructive/15`, `bg-muted/35` 같은 혼합 색은 네이티브 토큰에 없으므로 상태 변형 배지·버튼은 `transparent` 배경 + 상태색 테두리·글자로, 카드 푸터·탭 스트립 배경은 `muted` 토큰으로 대체합니다.
- **호버**: 터치 환경이므로 호버 대신 눌림 상태를 씁니다. 배경이 채워진 버튼(`default`·`secondary`·`signal`)은 불투명도 `0.9`, 투명 배경 버튼(`outline`·`ghost`·`destructive`)은 `border` 토큰 배경, 비활성 탭은 `card` 배경, `SpSectionRow`는 `muted` 배경입니다. 눌림 배경은 뒤 표면과 같은 색이면 보이지 않으므로, 어느 표면 위에도 놓일 수 있는 버튼은 4개 테마 모두에서 `background`·`card`·`muted`(카드 푸터)와 값이 다른 유일한 토큰인 `border`를 씁니다(어두운 테마에서는 반투명 흰색이라 웹의 `color-mix` 호버처럼 표면 위에 겹칩니다). `muted` 스트립 위의 탭은 웹 활성 탭과 같은 `card`를 씁니다. 테두리를 진하게 바꾸지 않습니다.
- **숫자 0의 명도**: `0`을 `muted-foreground`로 낮추는 규칙은 `primary`로 채운 `SpBadge` `default` 변형에는 적용하지 않고 `primary-foreground`를 유지합니다. 4개 테마에서 `primary` 위 `muted-foreground` 대비가 2.2~3.1로 4.5에 못 미치기 때문입니다. `secondary` 배경 위 대비는 4.5 이상이라 `secondary` 변형은 규칙을 그대로 따릅니다. 이 예외는 상위 규칙 `docs/ai/RULES.md` 2절에 적혀 있습니다.
- **라벨 줄바꿈**: 웹의 `whitespace-nowrap`에 맞춰 고정 높이 컨트롤(버튼, 배지, 탭)의 라벨은 `numberOfLines={1}`과 `flexShrink: 1`로 한 줄에 두고 넘치면 말줄임합니다.
- **제외 변형**: 웹 `Button`의 `link`와 `bar`·`bar-sm`·`bar-icon` 크기는 옮기지 않았습니다. 바 스트립은 `SpTabs`가 담당합니다. `Empty`의 `hasReticle` 장식도 CSS 의사 요소 기반이라 제외했습니다.
- **터치 영역**: 보이는 높이는 유지하고 터치 영역만 44로 넓힙니다. 방식은 컴포넌트마다 다릅니다.
    - `SpButton`과 `fitted` `SpTabs`는 `hitSlop`(버튼 `(44 - 높이) / 2`, 탭 위아래 4)을 씁니다. 부모 `View`가 `overflow: visible`이면 Fabric은 자식의 `hitSlop` 영역을 부모의 overflow 영역에 포함하므로 iOS·Android 모두 동작합니다.
    - `bar` `SpTabs`는 탭이 가로 `ScrollView` 안에 있고 `ScrollView`는 자기 경계 밖 터치를 받지 않으므로 `hitSlop`만으로는 36에 머뭅니다. 그래서 `ScrollView`에 `marginVertical: -4`를 주어 실제 프레임을 스트립 위아래로 4씩 넓히고, 내용 컨테이너 `paddingVertical: 4`로 탭의 보이는 위치와 스트립 하단 헤어라인 위치를 그대로 둡니다. 넓어진 패딩 영역은 탭의 `hitSlop`(위아래 4)이 받습니다.
    - `SpInput`은 Android `TextInput`이 `hitSlop`을 지원하지 않으므로 투명 `Pressable` 래퍼(`paddingVertical: 6`, `marginVertical: -6`)로 감싸 실제 터치 높이 44, 배치 높이 32를 만들고, 래퍼를 누르면 ref로 입력에 포커스합니다. 래퍼는 `accessible={false}`·`focusable={false}`라 스크린 리더와 키보드 포커스는 입력 자체에 갑니다.
    - 확장된 영역은 RN `hitSlop`과 같은 제약을 가집니다. 부모가 `overflow: hidden`이면 부모 경계 밖은 받지 않고, 뒤에 그려지는 형제가 겹치는 영역을 먼저 받습니다. 기기 실행 검증은 하지 않았고 RN 0.88.1 소스 기준 분석입니다.
    - 전체 폭 행인 `SpSectionRow`는 인접 행과 터치 영역이 겹치지 않도록 `minHeight: touch-min`(44)을 씁니다.
