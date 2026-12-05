# @sharpening/native

[Sharpening](https://github.com/B-HS/Sharpening) 디자인 시스템의 React Native 패키지입니다. 웹과 같은 원본에서 생성한 토큰(`SHARPENING_NATIVE_TOKENS`), 테마 프로바이더, 프리미티브 컴포넌트 7종을 담고 있습니다. 컴포넌트는 네이티브 모듈 없이 `react-native` 코어(`View`, `Text`, `Pressable`, `TextInput`, `ScrollView`, `StyleSheet`)만 씁니다.

## 설치

```bash
bun add @sharpening/native
```

## 사용

배럴 진입점이 없습니다. 모듈마다 경로를 직접 import 합니다.

```tsx
import { SpButton } from '@sharpening/native/components/sp-button'
import { SpCard } from '@sharpening/native/components/sp-card'
import { SpThemeProvider } from '@sharpening/native/components/sp-theme-provider'

export const DeployScreen = () => (
    <SpThemeProvider themeKey='neutralDark' radiusMode='micro'>
        <SpCard title='배포' description='main 브랜치'>
            <SpButton label='배포 실행' variant='signal' />
        </SpCard>
    </SpThemeProvider>
)
```

토큰만 쓸 수도 있습니다. `tokens` 모듈은 `react-native`를 import 하지 않습니다.

```ts
import { SHARPENING_NATIVE_TOKENS, type SharpeningNativeThemeKey } from '@sharpening/native/tokens'

const themeKey: SharpeningNativeThemeKey = 'neutralDark'
const colors = SHARPENING_NATIVE_TOKENS.themes[themeKey]
```

## 진입 경로

| 경로                                   | 내용                                                                                                         |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `@sharpening/native/tokens`            | `SHARPENING_NATIVE_TOKENS`와 타입 `SharpeningNativeThemeKey`, `SharpeningNativeTokens`                       |
| `@sharpening/native/components/<이름>` | `sp-theme-provider`, `sp-button`, `sp-card`, `sp-input`, `sp-badge`, `sp-section-row`, `sp-tabs`, `sp-empty` |
| `@sharpening/native/theme/<이름>`      | `use-sp-theme`(`useSpTheme`), `create-sp-theme`(`createSpTheme`), `sp-theme-context`                         |
| `@sharpening/native/styles/<이름>`     | 컴포넌트가 쓰는 순수 스타일 빌더(`create-sp-button-styles` 등)                                               |

## 테마

| prop         | 값                                                     | 기본          |
| ------------ | ------------------------------------------------------ | ------------- |
| `themeKey`   | `neutralDark`, `neutralLight`, `warmDark`, `warmLight` | `neutralDark` |
| `radiusMode` | `micro`, `sharp`                                       | `micro`       |

`SpThemeProvider` 밖에서는 기본값으로 동작합니다. 화면 코드에서 같은 테마 값이 필요하면 `useSpTheme()`으로 `colors`, `radius`, `hairlineWidth`를 읽습니다.

## peer 의존성

| 패키지         | 범위       |
| -------------- | ---------- |
| `react`        | `^19.0.0`  |
| `react-native` | `>=0.79.0` |

## 검증 범위

- 저장소의 테스트는 스타일 빌더의 불변식, 빌드 산출물과 tarball 구성, Node에서의 `tokens` import를 확인합니다. 타입 검사는 `react-native` `0.88.1`로 했습니다.
- 기기, 시뮬레이터, Expo에서 실행해 보지 않았고 Metro 번들도 확인하지 않았습니다.

## 문서

- [React Native 적용, 컴포넌트 props, 웹 규칙 변환표](https://github.com/B-HS/Sharpening/blob/main/docs/adapters/react-native-expo.md)
- [디자인 토큰 명세](https://github.com/B-HS/Sharpening/blob/main/docs/foundations/design-tokens.md)

## 라이선스

[MIT](https://github.com/B-HS/Sharpening/blob/main/packages/native/LICENSE)
